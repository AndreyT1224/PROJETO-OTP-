import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import OTPInputs from './OTPInputs';
import config from './config';

/**
 * LoginScreen
 *
 * Flow:
 * 1. User enters email and taps "Enviar Código"
 * 2. App generates OTP and sends to email via EmailJS (REST API)
 * 3. App navigates to verification UI with 6 separate inputs
 * 4. User types code -> app validates locally
 *
 * Notes:
 * - The project uses EmailJS via its REST endpoint:
 *   POST https://api.emailjs.com/api/v1.0/email/send
 * - You must fill src/config.js with your EmailJS IDs (serviceId, templateId, publicKey)
 * - Template in EmailJS should include variables: to_email and otp_code
 *
 * Security note:
 * - This is a demo for academic use. Avoid shipping public keys in production apps.
 */

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [stage, setStage] = useState('login'); // 'login' or 'verify'
  const [generatedCode, setGeneratedCode] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);

  // Validate basic email format
  const isValidEmail = (e) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
  };

  // Generate a 6-digit OTP as string
  const gerarCodigo = () => {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedCode(code);
    return code;
  };

  // Sends the OTP via EmailJS REST API.
  // The function is ready to use once you fill src/config.js with your IDs.
  const enviarCodigoEmail = async (toEmail) => {
    if (!config.serviceId || !config.templateId || !config.publicKey
        || config.serviceId.includes('YOUR') ) {
      // If the config has placeholder text, do not attempt to send.
      Alert.alert(
        'Configuração ausente',
        'Os IDs do EmailJS não foram configurados em src/config.js. Cole seus Service ID, Template ID e Public Key (user ID).'
      );
      return false;
    }

    const code = gerarCodigo();

    // Prepare payload according to EmailJS REST API
    const payload = {
      service_id: config.serviceId,
      template_id: config.templateId,
      user_id: config.publicKey,
      template_params: {
        to_email: toEmail,
        otp_code: code
      }
    };

    try {
      setLoading(true);
      const resp = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      setLoading(false);

      if (resp.ok) {
        // Email sent (EmailJS returns 200 on success)
        return code;
      } else {
        const txt = await resp.text();
        console.warn('EmailJS response not ok:', resp.status, txt);
        Alert.alert('Erro ao enviar', 'Falha ao enviar e-mail. Verifique suas configurações do EmailJS (Service/Template/Public Key).');
        return false;
      }
    } catch (err) {
      setLoading(false);
      console.error('Erro ao chamar EmailJS:', err);
      Alert.alert('Erro de conexão', 'Não foi possível conectar ao serviço de envio. Verifique sua internet e tente novamente.');
      return false;
    }
  };

  const handleEnviarCodigo = async () => {
    if (!email || !isValidEmail(email)) {
      Alert.alert('E-mail inválido', 'Por favor, insira um e-mail válido.');
      return;
    }
    // Attempt to send — enviarCodigoEmail returns code on success
    const code = await enviarCodigoEmail(email);
    if (code) {
      // Move to verification stage
      setStage('verify');
      setOtp('');
      Alert.alert('Código enviado', 'Verifique sua caixa de entrada. Caso não veja, confira spam.');
    }
  };

  const handleVerificar = () => {
    if (otp.length !== 6) {
      Alert.alert('Código incompleto', 'Digite os 6 dígitos do código.');
      return;
    }
    if (otp === generatedCode) {
      Alert.alert('Sucesso', 'Código correto — login efetuado!');
      // Reset state or proceed to protected area
      setStage('login');
      setEmail('');
      setGeneratedCode('');
      setOtp('');
    } else {
      Alert.alert('Código incorreto', 'O código informado não confere. Tente novamente ou reenvie.');
      setOtp('');
    }
  };

  const handleReenviar = async () => {
    // Re-send code (generate a new one)
    const code = await enviarCodigoEmail(email);
    if (code) {
      Alert.alert('Reenviado', 'Novo código enviado para seu e-mail.');
      setOtp('');
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.wrapper}
    >
      <View style={styles.container}>
        <Text style={styles.title}>Acesse sua conta</Text>
        {stage === 'login' ? (
          <>
            <Text style={styles.subtitle}>Digite seu e-mail para receber um código de acesso.</Text>
            <TextInput
              style={styles.input}
              placeholder="seu@exemplo.com"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={setEmail}
              editable={!loading}
            />

            <TouchableOpacity
              style={[styles.button, loading && styles.buttonDisabled]}
              onPress={handleEnviarCodigo}
              disabled={loading}
            >
              {loading ? <ActivityIndicator /> : <Text style={styles.buttonText}>Enviar Código</Text>}
            </TouchableOpacity>
            <Text style={styles.hint}>Este app usa EmailJS para enviar o OTP. Preencha src/config.js com seus IDs.</Text>
          </>
        ) : (
          <>
            <Text style={styles.subtitle}>Digite o código de 6 dígitos enviado para:</Text>
            <Text style={styles.emailText}>{email}</Text>

            <OTPInputs value={otp} onChange={setOtp} />

            <TouchableOpacity
              style={[styles.button, otp.length !== 6 && styles.buttonDisabled]}
              onPress={handleVerificar}
              disabled={otp.length !== 6}
            >
              <Text style={styles.buttonText}>Verificar</Text>
            </TouchableOpacity>

            <View style={styles.row}>
              <TouchableOpacity onPress={handleReenviar} disabled={loading}>
                <Text style={styles.linkText}>Reenviar código</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => { setStage('login'); setGeneratedCode(''); setOtp(''); }}>
                <Text style={[styles.linkText, {marginLeft:20}]}>Mudar e-mail</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  wrapper: { flex:1, backgroundColor: '#f3f6fb' },
  container: {
    flex: 1,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center'
  },
  title: { fontSize: 26, fontWeight: '700', marginBottom: 8, color: '#222' },
  subtitle: { fontSize: 14, color: '#555', textAlign: 'center', marginBottom: 6 },
  emailText: { fontSize: 14, color: '#333', marginBottom: 18 },
  input: {
    width: '90%',
    height: 50,
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 14,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0'
  },
  button: {
    width: '90%',
    height: 52,
    backgroundColor: '#0066ff',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 3
  },
  buttonDisabled: {
    opacity: 0.6
  },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  hint: { marginTop: 12, color: '#666', fontSize: 12, textAlign: 'center', width: '90%' },
  row: { flexDirection: 'row', marginTop: 14 },
  linkText: { color: '#0066ff', textDecorationLine: 'underline' }
});
