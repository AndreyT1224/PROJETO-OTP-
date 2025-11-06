import React, { useRef } from 'react';
import { View, TextInput, StyleSheet } from 'react-native';

/**
 * OTPInputs
 * - Receives value (string of 6 digits) and onChange(newValue)
 * - Provides 6 separate inputs for better UX
 */
export default function OTPInputs({ value, onChange }) {
  const inputs = Array.from({ length: 6 }, (_, i) => i);
  const refs = useRef([]);

  const handleChange = (text, idx) => {
    // Accept only digits and limit to one character per input
    const digit = text.replace(/[^0-9]/g, '').slice(-1);
    const valueArr = value.split('').slice(0,6);
    while (valueArr.length < 6) valueArr.push('');
    valueArr[idx] = digit || '';
    const newValue = valueArr.join('');
    onChange(newValue);
    if (digit && idx < 5) {
      // move focus to next input
      const next = refs.current[idx + 1];
      if (next) next.focus();
    }
  };

  const handleKeyPress = ({ nativeEvent }, idx) => {
    if (nativeEvent.key === 'Backspace' && (!value[idx] || value[idx] === '')) {
      // move focus to previous input
      const prev = refs.current[idx - 1];
      if (prev) prev.focus();
    }
  };

  return (
    <View style={styles.container}>
      {inputs.map((i) => (
        <TextInput
          key={i}
          ref={el => refs.current[i] = el}
          value={(value[i] || '')}
          onChangeText={(t) => handleChange(t, i)}
          onKeyPress={(e) => handleKeyPress(e, i)}
          keyboardType="numeric"
          maxLength={1}
          style={styles.input}
          textAlign="center"
          accessible
          accessibilityLabel={`OTP digit ${i+1}`}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '80%'
  },
  input: {
    width: 45,
    height: 55,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    backgroundColor: '#fff',
    fontSize: 22,
  }
});
