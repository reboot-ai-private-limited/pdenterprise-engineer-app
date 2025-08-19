import React from 'react';
import Svg, { Path } from 'react-native-svg';

const Eye = ({
  width = 24,
  height = 24,
  color = '#090909',
}: {
  width?: number;
  height?: number;
  color?: string;
}) => {
  return (
    <Svg width={width} height={height} fill="none" viewBox="0 0 24 24">
      <Path
        stroke={color}
        stroke-width="2"
        d="M21 12c0 1.2-4.03 6-9 6s-9-4.8-9-6c0-1.2 4.03-6 9-6s9 4.8 9 6Z"
      />
      <Path
        stroke={color}
        stroke-width="2"
        d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"
      />
    </Svg>
  );
};

export default Eye;
