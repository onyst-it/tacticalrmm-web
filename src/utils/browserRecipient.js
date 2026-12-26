// A fresh non-exportable private key for this request. The server returns sealed records.
export async function browserRecipient() {
  const pair = await crypto.subtle.generateKey(
    {
      name: "RSA-OAEP",
      modulusLength: 3072,
      publicExponent: new Uint8Array([1, 0, 1]),
      hash: "SHA-256",
    },
    false,
    ["encrypt", "decrypt"],
  );
  const spki = await crypto.subtle.exportKey("spki", pair.publicKey);
  return {
    key: pair.privateKey,
    recipient: btoa(String.fromCharCode(...new Uint8Array(spki))),
  };
}

export function checkRecords(expected, rows) {
  if (
    !Array.isArray(rows) ||
    rows.length !== expected.length ||
    rows.some((row, index) => row.id !== expected[index].id)
  )
    throw Error("Recovery records changed");
}
