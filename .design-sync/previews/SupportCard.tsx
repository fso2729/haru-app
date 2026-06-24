import { SupportCard } from "haru-app";

const phoneResource = {
  id: "1",
  name: "よりそいホットライン",
  description: "24時間、無料で相談できる電話相談窓口です",
  contact: "0120-279-338",
  type: "phone" as const,
};

const npoResource = {
  id: "2",
  name: "NPO法人D×P（ディーピー）",
  description: "10代・20代の孤立した若者への支援活動",
  url: "https://d-p.or.jp",
  type: "npo" as const,
};

const webResource = {
  id: "3",
  name: "ネモ（不登校の親の会）",
  description: "不登校の子を持つ親のオンラインコミュニティ",
  url: "https://nmo-forum.org",
  type: "web" as const,
};

export function PhoneResource() {
  return (
    <div style={{ maxWidth: 320, padding: 8 }}>
      <SupportCard resource={phoneResource} />
    </div>
  );
}

export function NpoResource() {
  return (
    <div style={{ maxWidth: 320, padding: 8 }}>
      <SupportCard resource={npoResource} />
    </div>
  );
}

export function WebResource() {
  return (
    <div style={{ maxWidth: 320, padding: 8 }}>
      <SupportCard resource={webResource} />
    </div>
  );
}

export function AllTypes() {
  return (
    <div
      style={{
        maxWidth: 320,
        padding: 8,
        display: "flex",
        flexDirection: "column",
        gap: 8,
      }}
    >
      <SupportCard resource={phoneResource} />
      <SupportCard resource={npoResource} />
      <SupportCard resource={webResource} />
    </div>
  );
}
