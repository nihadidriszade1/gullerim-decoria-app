import React from 'react';
import { Platform, Switch, SwitchProps } from 'react-native';

interface BrandSwitchProps extends Omit<SwitchProps, 'trackColor' | 'thumbColor'> {
  activeColor: string;
}

export function BrandSwitch({ activeColor, ...rest }: BrandSwitchProps) {
  const webExtra =
    Platform.OS === 'web'
      ? ({ activeThumbColor: '#FFFFFF' } as Record<string, unknown>)
      : {};

  return (
    <Switch
      {...rest}
      {...webExtra}
      thumbColor="#FFFFFF"
      ios_backgroundColor="#CBD5E1"
      trackColor={{ true: activeColor, false: '#CBD5E1' }}
    />
  );
}
