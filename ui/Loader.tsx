import { ActivityIndicator } from 'react-native';
import React from 'react';

const Loader = ({
  size = 'small',
  color = '#090909',
}: {
  size?: 'small' | 'large';
  color?: string;
}) => {
  return <ActivityIndicator size={size} color={color} />;
};

export default Loader;
