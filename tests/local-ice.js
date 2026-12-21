// Ephemeral STUN Binding responses for loopback tests. No relay or external traffic.
import dgram from "node:dgram";
export async function localIce() {
  const udp = dgram.createSocket("udp4");
  udp.on("message", (data, peer) => {
    if (
      data.length < 20 ||
      data.readUInt16BE() !== 1 ||
      data.readUInt32BE(4) !== 0x2112a442
    )
      return;
    let response = Buffer.alloc(32);
    response.writeUInt16BE(0x101);
    response.writeUInt16BE(12, 2);
    data.copy(response, 4, 4, 20);
    response.writeUInt16BE(0x20, 20);
    response.writeUInt16BE(8, 22);
    response[25] = 1;
    response.writeUInt16BE(peer.port ^ 0x2112, 26);
    peer.address
      .split(".")
      .forEach((octet, n) => (response[28 + n] = Number(octet) ^ data[4 + n]));
    udp.send(response, peer.port, peer.address);
  });
  await new Promise((resolve) => udp.bind(0, "127.0.0.1", resolve));
  return {
    url: "stun:127.0.0.1:" + udp.address().port,
    stop: () => udp.close(),
  };
}
