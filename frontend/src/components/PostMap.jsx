// 地図コンポーネント（Leaflet + OpenStreetMap。無料・APIキー不要）。
//   ・onChange を渡す → 地図をタップしてピンを置ける「入力用」（投稿作成・編集画面）
//   ・onChange なし   → ピンを表示するだけの「閲覧用」（詳細画面）
// value は { latitude, longitude } または null（ピンなし）。
import {
  CircleMarker,
  MapContainer,
  TileLayer,
  useMapEvents,
} from "react-leaflet";

const JAPAN_CENTER = [36.2048, 138.2529]; // ピンが無いときに最初に映す場所（日本全体）

// 地図のタップを検知して、タップした位置の緯度・経度を親に伝える
function ClickHandler({ onPick }) {
  useMapEvents({
    click(event) {
      onPick({ latitude: event.latlng.lat, longitude: event.latlng.lng });
    },
  });
  return null;
}

export default function PostMap({ value, onChange, height = 260 }) {
  const center = value ? [value.latitude, value.longitude] : JAPAN_CENTER;

  return (
    // isolate：地図内部の重なり順がヘッダーやナビを突き抜けないようにする
    <div
      className="isolate overflow-hidden rounded-2xl border border-line"
      style={{ height }}
    >
      <MapContainer
        center={center}
        zoom={value ? 13 : 5}
        scrollWheelZoom={false}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
          // OpenStreetMapの利用条件により、この著作権表示は消さないこと
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        {onChange && <ClickHandler onPick={onChange} />}
        {value && (
          <CircleMarker
            center={[value.latitude, value.longitude]}
            radius={10}
            pathOptions={{
              color: "#ffffff",
              weight: 3,
              fillColor: "#287ef0",
              fillOpacity: 1,
            }}
          />
        )}
      </MapContainer>
    </div>
  );
}
