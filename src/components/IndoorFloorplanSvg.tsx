import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Svg, { Circle, G, Line, Polyline, Rect, Text as SvgText } from 'react-native-svg';
import { INDOOR_HOSPITALS, type HospitalWingKey } from '../data/indoorHospitalConfigs';
import type { IndoorRouteResult } from '../services/indoorPathfinder';
import type { Language } from '../types';
import { COLORS, RADII } from '../theme/theme';

interface Props {
  hospitalKey: HospitalWingKey;
  route: IndoorRouteResult;
  lang: Language;
  zoomScale: number;
}

export function IndoorFloorplanSvg({ hospitalKey, route, lang, zoomScale }: Props) {
  const config = INDOOR_HOSPITALS[hospitalKey];
  const pointsAttr = route.points.map((p) => `${p.x},${p.y}`).join(' ');
  const startNode = config.nodes[route.safeStart];
  const endNode = config.nodes[route.safeEnd];
  const svgW = Math.round(620 * zoomScale);
  const svgH = Math.round(385 * zoomScale);

  return (
    <View style={styles.container}>
      <ScrollView horizontal showsHorizontalScrollIndicator>
        <Svg width={svgW} height={svgH} viewBox="0 0 900 560">
          <Rect x={8} y={8} width={884} height={544} rx={24} fill="#F8FAFC" stroke="#CBD5E1" strokeWidth={3} />

          {/* Corridor network lines */}
          {config.edges.map(([u, v], idx) => {
            const nu = config.nodes[u];
            const nv = config.nodes[v];
            if (!nu || !nv) return null;
            return (
              <Line
                key={`e-${idx}`}
                x1={nu.x}
                y1={nu.y}
                x2={nv.x}
                y2={nv.y}
                stroke="#CBD5E1"
                strokeWidth={14}
                strokeLinecap="round"
              />
            );
          })}

          {/* Room blocks */}
          {Object.entries(config.nodes).map(([key, node]) => {
            if (!node.box) return null;
            const px = node.pinX ?? node.x;
            const py = node.pinY ?? node.y;
            const isStart = key === route.safeStart;
            const isEnd = key === route.safeEnd;
            const title = lang === 'hi' ? node.titleHi || node.hi : node.titleEn || node.en;
            const sub = lang === 'hi' ? node.subHi || '' : node.subEn || '';
            return (
              <G key={key}>
                <Rect
                  x={px - node.box.w / 2}
                  y={py - node.box.h / 2}
                  width={node.box.w}
                  height={node.box.h}
                  rx={12}
                  fill={node.box.color}
                  stroke={isEnd ? '#0F766E' : isStart ? '#0284C7' : node.box.border}
                  strokeWidth={isStart || isEnd ? 4 : 2}
                />
                <SvgText
                  x={px}
                  y={py - 4}
                  fontSize="13"
                  fontWeight="700"
                  fill="#0F172A"
                  textAnchor="middle"
                >
                  {title}
                </SvgText>
                {!!sub && (
                  <SvgText
                    x={px}
                    y={py + 14}
                    fontSize="10.5"
                    fill="#475569"
                    textAnchor="middle"
                  >
                    {sub}
                  </SvgText>
                )}
              </G>
            );
          })}

          {/* Active shortest path */}
          {route.points.length >= 2 && (
            <Polyline
              points={pointsAttr}
              fill="none"
              stroke="#0D9488"
              strokeWidth={8}
              strokeDasharray="12,8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Start & Destination markers */}
          {startNode && (
            <G>
              <Circle
                cx={startNode.pinX ?? startNode.x}
                cy={startNode.pinY ?? startNode.y}
                r={12}
                fill="#0284C7"
                stroke="#FFFFFF"
                strokeWidth={3}
              />
              <SvgText
                x={startNode.pinX ?? startNode.x}
                y={(startNode.pinY ?? startNode.y) + 4}
                fontSize="11"
                fontWeight="700"
                fill="#FFFFFF"
                textAnchor="middle"
              >
                A
              </SvgText>
            </G>
          )}
          {endNode && (
            <G>
              <Circle
                cx={endNode.pinX ?? endNode.x}
                cy={endNode.pinY ?? endNode.y}
                r={14}
                fill="#DC2626"
                stroke="#FFFFFF"
                strokeWidth={3}
              />
              <SvgText
                x={endNode.pinX ?? endNode.x}
                y={(endNode.pinY ?? endNode.y) + 4}
                fontSize="12"
                fontWeight="700"
                fill="#FFFFFF"
                textAnchor="middle"
              >
                B
              </SvgText>
            </G>
          )}
        </Svg>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: RADII.md,
    borderWidth: 1,
    borderColor: COLORS.slate200,
    backgroundColor: COLORS.white,
    overflow: 'hidden',
  },
});
