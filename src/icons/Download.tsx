import Svg, { Path } from 'react-native-svg';

export default function Download({
  width = 24,
  height = 24,
}: {
  width?: number;
  height?: number;
}) {
  return (
    <Svg width={width} height={height} fill="none" viewBox="0 0 24 24">
      <Path
        stroke="#ffffff"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
        d="M4 15v2a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-2m-8 1V4m0 12-4-4m4 4 4-4"
      />
    </Svg>
  );
}
