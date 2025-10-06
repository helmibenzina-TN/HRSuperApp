import React from 'react';
import { Text, StyleSheet } from 'react-native';

// Material Icons mapping for web
const iconMap: { [key: string]: string } = {
  'home': '🏠',
  'people': '👥',
  'notifications': '🔔',
  'apps': '⚙️',
  'event-available': '📅',
  'receipt': '🧾',
  'access-time': '⏰',
  'thumb-up': '👍',
  'campaign': '📢',
  'assessment': '📊',
  'devices': '💻',
  'poll': '📋',
  'account-balance-wallet': '💰',
  'settings': '⚙️',
  'chevron-right': '›',
  'chevron-left': '‹',
  'search': '🔍',
  'close': '✕',
  'email': '✉️',
  'phone': '📞',
  'badge': '🎫',
  'business': '🏢',
  'work': '💼',
  'calendar-today': '📆',
  'person': '👤',
  'location-on': '📍',
  'arrow-back': '←',
  'download': '⬇️',
  'event': '📅',
  'qr-code': '⊞',
  'confirmation-number': '#',
  'laptop-mac': '💻',
  'phone-iphone': '📱',
  'monitor': '🖥️',
  'tablet-mac': '📱',
  'mouse': '🖱️',
  'headset': '🎧',
  'help-outline': '❓',
  'schedule': '⏱️',
  'check-circle': '✓',
  'visibility': '👁️',
  'push-pin': '📌',
  'star': '★',
  'star-half': '⯨',
  'star-border': '☆',
  'trending-up': '↗',
  'trending-down': '↘',
  'receipt-long': '🧾',
  'dark-mode': '🌙',
  'help': '❓',
  'feedback': '💬',
  'bug-report': '🐛',
  'info': 'ℹ️',
  'description': '📄',
  'privacy-tip': '🔒',
  'delete-sweep': '🗑️',
  'lock': '🔒',
  'fingerprint': '👆',
  'language': '🌐',
  'sentiment-satisfied': '😊',
  'home-work': '🏠',
  'school': '🎓',
};

interface IconProps {
  name: string;
  size?: number;
  color?: string;
  style?: any;
}

const Icon: React.FC<IconProps> = ({ name, size = 24, color = '#000', style }) => {
  const iconChar = iconMap[name] || '•';
  
  return (
    <Text
      style={[
        styles.icon,
        {
          fontSize: size,
          color: color,
          lineHeight: size,
          width: size,
          height: size,
        },
        style,
      ]}
    >
      {iconChar}
    </Text>
  );
};

const styles = StyleSheet.create({
  icon: {
    textAlign: 'center',
    fontFamily: 'system-ui',
  },
});

export default Icon;

