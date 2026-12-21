// Private test fixture. No configuration file, no remote access, no permanent account.
import { spawn } from "node:child_process";
import { randomBytes, randomInt, createHash } from "node:crypto";
import { once } from "node:events";
import { createSocket } from "node:dgram";
import { setTimeout as delay } from "node:timers/promises";
import { resolve } from "node:path";
import { rmSync } from "node:fs";

async function openRange() {
  for (let n = 0; n < 50; n++) {
    let first = randomInt(22000, 43000),
      sockets = [];
    try {
      for (let p = first; p < first + 34; p++) {
        let socket = createSocket("udp4");
        sockets.push(socket);
        socket.bind(p, "127.0.0.1");
        await once(socket, "listening");
      }
      return first;
    } catch {
    } finally {
      for (let s of sockets)
        try {
          s.close();
        } catch {}
    }
  }
  throw Error("Kein freier Portbereich");
}
export async function relay() {
  const port = await openRange(),
    realm = "hain.invalid";
  const user = randomBytes(13).toString("hex"),
    password = randomBytes(20).toString("hex");
  const key = createHash("md5")
    .update(user + ":" + realm + ":" + password)
    .digest("hex");
  const pidfile = resolve("node_modules/.relay-" + port + ".pid");
  const proc = spawn(
    process.env.TURNSERVER || "turnserver",
    [
      "-n",
      "--log-file=stdout",
      "--no-cli",
      "--no-tls",
      "--no-dtls",
      "--no-tcp",
      "--no-tcp-relay",
      "--listening-ip=127.0.0.1",
      "--relay-ip=127.0.0.1",
      "--listening-port=" + port,
      "--min-port=" + (port + 2),
      "--max-port=" + (port + 33),
      "--relay-threads=1",
      "--pidfile=" + pidfile,
      "--denied-peer-ip=0.0.0.0-255.255.255.255",
      "--allowed-peer-ip=127.0.0.1",
      "--allow-loopback-peers",
      "--userdb=:memory:",
      "--lt-cred-mech",
      "--realm=" + realm,
      "--user=" + user + ":0x" + key,
    ],
    { stdio: "ignore", cwd: resolve("node_modules") },
  );
  const stop = async () => {
    if (proc.exitCode === null && proc.signalCode === null) {
      const done = once(proc, "exit");
      proc.kill();
      const timer = setTimeout(() => proc.kill("SIGKILL"), 1500);
      await done;
      clearTimeout(timer);
    }
    rmSync(pidfile, { force: true });
    console.log("Lokaler TURN-Prozess beendet.");
  };
  process.once("exit", () => {
    if (proc.exitCode === null && proc.signalCode === null) proc.kill();
  });
  await once(proc, "spawn");
  await delay(500);
  if (proc.exitCode !== null) throw Error("Lokaler TURN-Start fehlgeschlagen.");
  return {
    stop,
    async fill(p) {
      if (!(await p.locator("#turn").isVisible()))
        await p.locator("#iceOptions summary").click();
      await p.fill("#turn", "turn:127.0.0.1:" + port + "?transport=udp");
      // Keep credentials away from Playwright action diagnostics.
      await p.evaluate(
        ([user, pass]) => {
          document.querySelector("#turnUser").value = user;
          document.querySelector("#turnPass").value = pass;
        },
        [user, password],
      );
    },
    verify(raw) {
      if ([password, user, key].some((x) => raw.includes(x)))
        throw Error("Unerwartete TURN-Daten");
    },
  };
}
