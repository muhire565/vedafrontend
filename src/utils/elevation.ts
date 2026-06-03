import { Platform, ViewStyle } from 'react-native';

/** iOS/Android shadows; on web uses `boxShadow` to satisfy react-native-web. */
export function webSafeElevation(
  shadowOpacity: number,
  shadowRadius: number,
  offsetHeight: number
): ViewStyle {
  if (Platform.OS === 'web') {
    return {
      boxShadow: `0 ${offsetHeight}px ${shadowRadius}px rgba(0, 0, 0, ${shadowOpacity})`,
    } as ViewStyle;
  }
  return {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: offsetHeight },
    shadowOpacity,
    shadowRadius,
    elevation: Math.min(12, Math.max(2, Math.round(shadowRadius / 2))),
  };
}
