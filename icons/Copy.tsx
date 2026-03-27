import React from 'react';
import Svg, { Path } from 'react-native-svg';

const Copy = ({
  width = 24,
  height = 24,
}: {
  width?: number;
  height?: number;
}) => {
  return (
    <Svg width={width} height={height} fill="#d9d9d9" viewBox="0 0 24 24">
      <Path
        fillRule="evenodd"
        d="M18 3a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-1V9a4 4 0 0 0-4-4h-3a1.99 1.99 0 0 0-1 .267V5a2 2 0 0 1 2-2h7Z"
        clipRule="evenodd"
      />
      <Path
        fillRule="evenodd"
        d="M8 7.054V11H4.2a2 2 0 0 1 .281-.432l2.46-2.87A2 2 0 0 1 8 7.054ZM10 7v4a2 2 0 0 1-2 2H4v6a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3Z"
        clipRule="evenodd"
      />
    </Svg>
  );
};

export default Copy;
