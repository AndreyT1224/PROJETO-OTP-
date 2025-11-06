# LoginOTPApp (EmailJS version)

Aplicativo Expo React Native (pronto para VS Code + Expo Go)
Fluxo: Login por e-mail -> envio de OTP via EmailJS -> verificação com 6 inputs.

## Estrutura
- App.js
- src/
  - LoginScreen.js
  - OTPInputs.js
  - config.js

## Pré-requisitos
- Node.js instalado
- Expo CLI (opcional) — pode instalar globalmente:
  ```
  npm install -g expo-cli
  ```

## Como rodar
1. No terminal, na pasta do projeto:
   ```
   npm install
   npm run start
   ```
2. Abra o QR code com o app **Expo Go** no seu celular, ou rode em emulador.

## Configurar EmailJS
1. Acesse https://www.emailjs.com/ e crie uma conta gratuita.
2. Adicione um serviço de e-mail (ex: Gmail).
3. Crie um template com as variáveis `to_email` e `otp_code`.
4. Copie seu **Service ID**, **Template ID** e **Public Key** (user ID).
5. Abra `src/config.js` e cole os valores nos campos `serviceId`, `templateId` e `publicKey`.

Exemplo de template (EmailJS):
- Assunto: Seu código de acesso
- Corpo: "Olá, seu código é: {{otp_code}}"

## Observações importantes
- Este projeto é educativo. Evite expor chaves públicas/privadas em repositórios públicos.
- O envio de e-mails depende do EmailJS — verifique quotas e políticas do serviço.
- Para produção, considere usar um back-end seguro e não incluir chaves sensíveis no app.
- Código está comentado para facilitar apresentação ao professor.

Se quiser, eu posso:
- Inserir uma tela de configurações para editar os IDs direto no app.
- Implementar envio via outro serviço (Firebase/Twilio) — me diga qual.
