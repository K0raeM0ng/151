import React, { useEffect, useRef } from 'react';
import { AnalysisResult } from '../types';

// Leaflet 타입 정의
declare global {
  interface Window {
    L: any;
  }
}

interface KoreaMapChartProps {
  data: AnalysisResult[];
  title: string;
}

// 7개 권역 중심 좌표 및 분포 범위(Spread, 대략적인 km 반경)
// spread 값은 정규분포의 표준편차 역할로, 지역의 넓이를 대략적으로 반영
const REGION_CONFIG: Record<string, { coords: [number, number]; spread: number }> = {
  '서울': { coords: [37.5665, 126.9780], spread: 0.08 },
  '수도권(인천/경기)': { coords: [37.4, 127.2], spread: 0.35 },
  '강원/충북': { coords: [37.5, 128.2], spread: 0.45 },
  '대전/충남': { coords: [36.5, 126.9], spread: 0.3 },
  '대구/경북': { coords: [36.3, 128.7], spread: 0.35 },
  '부산/경남/울산': { coords: [35.4, 128.5], spread: 0.3 },
  '광주/전남/전북/제주': { coords: [35.3, 127.0], spread: 0.5 } // 범위가 넓음
};

// 정규분포 난수 생성 (Box-Muller transform)
// 중심에 데이터가 밀집되도록 자연스러운 분포를 만듦
function randn_bm() {
    let u = 0, v = 0;
    while(u === 0) u = Math.random(); //Converting [0,1) to (0,1)
    while(v === 0) v = Math.random();
    return Math.sqrt( -2.0 * Math.log( u ) ) * Math.cos( 2.0 * Math.PI * v );
}

const KoreaMapChart: React.FC<KoreaMapChartProps> = ({ data, title }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);

  useEffect(() => {
    if (!mapRef.current || !window.L) return;

    // 1. 지도 초기화
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
    }

    // Datashader 스타일을 위해 배경을 어둡게 설정해야 하므로 CartoDB Dark Matter 타일 사용 예정
    const map = window.L.map(mapRef.current, {
      preferCanvas: true // Canvas 렌더러 강제 사용 (성능 최적화)
    }).setView([35.9, 127.6], 7);
    
    mapInstanceRef.current = map;

    // 2. 타일 레이어: CartoDB Dark Matter (데이터가 빛나 보이게 하기 위함)
    window.L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
      subdomains: 'abcd',
      maxZoom: 19
    }).addTo(map);

    // 3. 데이터 시각화 (Point Cloud Generation)
    // 각 지역의 표본 수(Count)만큼 점을 생성하여 밀도를 표현
    // 색상은 소득(Average Income)에 따라 매핑

    const values = data.map(d => d.average);
    const minVal = Math.min(...values);
    const maxVal = Math.max(...values);

    // 색상 보간 함수 (Blue -> Cyan -> Lime -> Yellow -> Red) - 열화상 카메라 느낌
    const getColor = (value: number) => {
      const norm = (value - minVal) / (maxVal - minVal || 1);
      
      if (norm < 0.25) return '#3b82f6'; // Blue
      if (norm < 0.5) return '#06b6d4'; // Cyan
      if (norm < 0.75) return '#84cc16'; // Lime
      return '#ef4444'; // Red
    };

    // 성능을 위해 하나의 Canvas Renderer 레이어 그룹 사용
    const markers: any[] = [];

    data.forEach(item => {
      const config = REGION_CONFIG[item.group];
      if (config) {
        // 표본 수에 비례하여 점 개수 생성 (성능을 위해 스케일 조정)
        // 너무 많으면 브라우저가 느려지므로 적절히 나눔 (예: 5명당 1개 점)
        const densityFactor = 5; 
        const pointsCount = Math.floor(item.count / densityFactor);
        const color = getColor(item.average);

        for (let i = 0; i < pointsCount; i++) {
          // 중심 좌표에서 정규분포로 무작위 확산
          const lat = config.coords[0] + (randn_bm() * config.spread);
          const lng = config.coords[1] + (randn_bm() * config.spread);

          // 점 생성
          // Datashader 느낌을 위해 매우 작고 투명한 원을 겹쳐서 그림
          const marker = window.L.circleMarker([lat, lng], {
            radius: 1.5,        // 매우 작은 점
            fillColor: color,
            color: color,       // 테두리 없음
            weight: 0,
            opacity: 0,
            fillOpacity: 0.15,  // 매우 낮은 투명도 -> 겹칠수록 밝아짐 (Additive Blending 효과)
            interactive: false  // 성능을 위해 상호작용 끔
          });
          
          markers.push(marker);
        }

        // 중심점에 라벨 표시 (선택 사항)
        const label = window.L.marker(config.coords, {
          icon: window.L.divIcon({
            className: 'text-label',
            html: `<div style="text-align: center; color: white; text-shadow: 0 0 4px black; font-size: 10px; font-weight: bold; pointer-events: none;">
                    ${item.group}<br/>
                    <span style="color:${color}">${Math.round(item.average).toLocaleString()}만</span>
                   </div>`,
            iconSize: [100, 40],
            iconAnchor: [50, 20]
          })
        });
        label.addTo(map);
      }
    });

    // 모든 마커를 지도에 추가 (LayerGroup 사용)
    window.L.layerGroup(markers).addTo(map);

    // Cleanup
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [data]);

  return (
    <div className="bg-[#1a1a1a] p-6 rounded-xl shadow-lg border border-gray-800 h-full flex flex-col">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-bold text-white">{title} <span className="text-xs text-gray-400 font-normal ml-2">(Datashader Style Density)</span></h3>
        <div className="flex items-center gap-2 text-xs text-gray-400">
           <span className="inline-block w-2 h-2 rounded-full bg-blue-500"></span> 저소득
           <span className="inline-block w-20 h-1 bg-gradient-to-r from-blue-500 via-cyan-400 to-red-500 rounded-full"></span>
           <span className="inline-block w-2 h-2 rounded-full bg-red-500"></span> 고소득
        </div>
      </div>
      
      <div className="flex-grow w-full h-[500px] rounded-lg overflow-hidden border border-gray-700 relative z-0">
        <div ref={mapRef} className="w-full h-full bg-black" id="leaflet-map"></div>
      </div>
      
      <p className="text-xs text-gray-500 mt-3 text-center">
        * 점의 밀도는 표본 수(인구 밀도)를, 색상은 소득 수준을 나타냅니다. (Datashader 시뮬레이션)
      </p>
    </div>
  );
};

export default KoreaMapChart;
