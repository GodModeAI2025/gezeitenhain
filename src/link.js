// No signalling server. Exchange one-use offers by a trusted route.
export function makeLink({ get, set, onStatus, command, onDrop }) {
  let peer,
    channel,
    role = "",
    connected = false,
    out = "",
    status = "",
    seq = 0,
    last = 0,
    stamp = 0,
    burst = 0,
    deadline = 0;
  function update(s) {
    status = s;
    onStatus();
  }
  function close() {
    let old = peer;
    peer = null;
    channel = null;
    connected = false;
    role = "";
    out = "";
    status = "";
    deadline = 0;
    old?.close();
  }
  function fail(msg) {
    const was = role;
    close();
    onDrop(was);
    update(msg);
  }
  function send(data) {
    if (
      !connected ||
      channel.readyState !== "open" ||
      channel.bufferedAmount > 450000
    )
      return false;
    try {
      channel.send(JSON.stringify(data));
      return true;
    } catch {
      return false;
    }
  }
  function sync(reason = "") {
    if (
      role === "host" &&
      connected &&
      !send({ snapshot: get(), seq: ++seq, reason })
    )
      fail("Übertragung stockt. Spiel zur Sicherheit angehalten.");
  }
  function setup(kind, config) {
    const relay = config.relay;
    close();
    role = kind;
    last = seq = 0;
    let pc = (peer = new RTCPeerConnection({
      iceServers: config.servers,
      iceTransportPolicy: config.relay ? "relay" : "all",
    }));
    function hook(ch) {
      if (pc !== peer || channel || ch.label !== "hain-v1") {
        ch.close();
        return;
      }
      channel = ch;
      ch.onopen = () => {
        if (pc !== peer) return;
        out = "";
        connected = true;
        deadline = 0;
        stamp = performance.now();
        update(
          kind === "host"
            ? "Abendbund verbunden. " +
                (relay ? "TURN aktiv. " : "") +
                "Beide können fortsetzen."
            : "Morgenbund verbunden. Warte auf den Spielstand.",
        );
        if (kind === "host") sync();
      };
      ch.onmessage = (e) => {
        if (pc !== peer) return;
        const now = performance.now();
        try {
          if (
            typeof e.data !== "string" ||
            e.data.length > (kind === "host" ? 280 : 180000)
          )
            throw Error();
          const m = JSON.parse(e.data);
          if (!m || typeof m !== "object") throw Error();
          stamp = now;
          if (m.ping === 1) return;
          if (!Number.isSafeInteger(m.seq) || m.seq <= last) throw Error();
          last = m.seq;
          if (kind === "guest") {
            set(
              JSON.stringify(m.snapshot),
              typeof m.reason === "string" ? m.reason.slice(0, 100) : "",
            );
            if (m.seq === 1)
              update(
                "Du führst den Abendbund. " +
                  (relay ? "TURN aktiv." : "Die Partie ist gekoppelt."),
              );
          } else {
            if (now < burst && m.pause !== true)
              return sync("Bitte einen Moment warten.");
            burst = now + 120;
            if (
              (m.pause !== undefined && typeof m.pause !== "boolean") ||
              (m.pause === undefined &&
                (typeof m.key !== "string" || !Number.isInteger(m.i)))
            )
              throw Error();
            const reason = command(1, m);
            sync(reason);
          }
        } catch {
          fail("Ungültige Übertragung. Partie angehalten.");
        }
      };
      ch.onclose = ch.onerror = () => {
        if (peer === pc)
          fail(
            "Kanal geschlossen. Für den Wiederbeitritt neue Codes tauschen.",
          );
      };
    }
    pc.onconnectionstatechange = () => {
      if (
        pc === peer &&
        ["failed", "disconnected", "closed"].includes(pc.connectionState)
      )
        fail(
          "Verbindung verloren. Nutzt bei Bedarf eigenes TURN und tauscht neue Codes.",
        );
    };
    if (kind === "host")
      hook(pc.createDataChannel("hain-v1", { ordered: true }));
    else pc.ondatachannel = (e) => hook(e.channel);
    return pc;
  }
  function decode(input, type) {
    let raw = input.trim();
    if (raw.length > 45000 || !raw.startsWith("HAIN1.")) throw Error();
    const msg = JSON.parse(atob(raw.slice(6)));
    if (
      msg.type !== type ||
      typeof msg.sdp !== "string" ||
      !msg.sdp.startsWith("v=0")
    )
      throw Error();
    return { type, sdp: msg.sdp };
  }
  async function collect(pc, desc, relay) {
    await pc.setLocalDescription(desc);
    if (pc.iceGatheringState !== "complete")
      await new Promise((r) => {
        const id = setTimeout(r, relay ? 11000 : 4500);
        pc.onicegatheringstatechange = () => {
          if (pc.iceGatheringState === "complete") {
            clearTimeout(id);
            r();
          }
        };
      });
    if (pc !== peer || connected) return;
    const { type, sdp } = pc.localDescription;
    if (relay && !/ typ relay\b/.test(sdp)) {
      fail(
        "Kein Relay erreichbar. Prüfe TURN-Adresse, Zugang und Transport. Dann mit neuen Codes erneut versuchen.",
      );
      return;
    }
    out = "HAIN1." + btoa(JSON.stringify({ type, sdp }));
    update(
      role === "host"
        ? "Angebot weitergeben und Antwort unten einsetzen."
        : "Antwort dem Morgenbund schicken. Diese Seite offen lassen.",
    );
  }
  async function start(kind, code, config) {
    let attempt = peer;
    try {
      if (kind === "answer") {
        if (
          role !== "host" ||
          !peer ||
          peer.signalingState !== "have-local-offer"
        )
          throw Error();
        await peer.setRemoteDescription(decode(code, "answer"));
        if (attempt !== peer) return;
        if (!connected) {
          deadline = performance.now() + 24000;
          update("Antwort angenommen. Verbindung wird aufgebaut …");
        }
        return;
      }
      const offer = kind === "guest" ? decode(code, "offer") : null;
      const pc = setup(kind, config);
      attempt = pc;
      update("Sammle lokale Verbindungsdaten …");
      if (offer) await pc.setRemoteDescription(offer);
      await collect(
        pc,
        offer ? await pc.createAnswer() : await pc.createOffer(),
        config.relay,
      );
      if (peer === pc && offer && !connected)
        deadline = performance.now() + 90000;
    } catch {
      if (attempt && peer !== attempt) return;
      if (kind === "answer")
        update(
          "Antwort ungültig. Prüfe den vollständigen Code oder starte erneut.",
        );
      else
        fail(
          "Kopplung fehlgeschlagen. Prüfe Code und Serverdaten und versuche es erneut.",
        );
    }
  }
  setInterval(() => {
    if (!connected) {
      if (deadline && performance.now() > deadline)
        fail(
          "Keine Verbindung. Prüft das Netzwerk oder nutzt eigenes TURN und neue Codes.",
        );
      return;
    }
    if (performance.now() - stamp > 12500) {
      fail("Zeitüberschreitung. Partie angehalten.");
      return;
    }
    send({ ping: 1 });
  }, 2400);
  return {
    start,
    sync,
    close,
    get role() {
      return role;
    },
    get connected() {
      return connected;
    },
    get out() {
      return out;
    },
    get status() {
      return status;
    },
    request(data) {
      return send({ ...data, seq: ++seq });
    },
  };
}
