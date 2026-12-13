"use client";

import { Text } from "@react-three/drei";
import type { ThreeElements } from "@react-three/fiber";

// Archivo (OFL) for body copy, Anton (OFL) for big titles.
const BODY_FONT = "/fonts/Archivo-Medium.woff";
export const ANTON_TTF = "/fonts/Anton-Regular.ttf";

/** Crisp flat text for the boards (signed-distance-field text, sharp at any zoom). */
export function Copy({
  children,
  size = 0.2,
  color = "#2b2620",
  width,
  font = BODY_FONT,
  align = "left",
  anchorX = "left",
  anchorY = "top",
  lineHeight = 1.35,
  ...props
}: {
  children: string;
  size?: number;
  color?: string;
  width?: number;
  font?: string;
  align?: "left" | "center" | "right";
  anchorX?: "left" | "center" | "right";
  anchorY?: "top" | "middle" | "bottom";
  lineHeight?: number;
} & Omit<ThreeElements["group"], "children">) {
  return (
    <group {...props}>
      <Text
        font={font}
        fontSize={size}
        color={color}
        maxWidth={width}
        textAlign={align}
        anchorX={anchorX}
        anchorY={anchorY}
        lineHeight={lineHeight}
      >
        {children}
        {/* unlit, so board text stays pure ink regardless of the sun */}
        <meshBasicMaterial toneMapped={false} />
      </Text>
    </group>
  );
}
