# RF Gestão

Painel administrativo local em português para Android 8 ou superior, com WebView atualizado. A camada de negócio e as telas são escritas em Ruby e compiladas por Opal. A Activity Java serve os arquivos empacotados ao WebView. O app não solicita permissão de internet.

## Primeira venda

1. Em Minha conta, edite a empresa e o nome do responsável. Renomeie a operação e a unidade Matriz se necessário.
2. Cadastre uma categoria e depois um produto com preço, saldo e estoque mínimo.
3. Abra Pedido e selecione produto, quantidade e situação do pagamento. Cada pedido contém um produto. O saldo é debitado na criação.
4. Em Pagamentos, confirme um recebimento manual para incluir o valor na receita ou cancele um pedido pendente para devolver o saldo. O painel mostra a receita acumulada.
5. Use Estoque para ajustar saldos e Auditoria para consultar o histórico local.

A faixa de abas desliza horizontalmente. O QR contém o identificador local da unidade. Acessos registra entradas e saídas manualmente. A confirmação de maioridade é declaratória.

## Escopo

Versão individual para uso local. Sem autenticação, sincronização, backup, processamento bancário, emissão fiscal ou controle físico de portas. O histórico é editável por quem possui acesso aos dados do aparelho. Evite dados sensíveis. Limpar os dados ou desinstalar apaga os registros. Para atualizar sem reinstalar, preserve a chave de assinatura e aumente o versionCode.

## Compilação

Linux, Node 22+, JDK 21, Android SDK Platform 35, Build Tools 35.0.0, Eclipse ECJ 3.38.0 e zip. Use um keystore PKCS12 próprio de uma chave com a mesma senha para chave e arquivo. Guarde-o fora do Git.

```bash
npm ci
export BT="$ANDROID_HOME/build-tools/35.0.0"
export ANDROID_JAR="$ANDROID_HOME/platforms/android-35/android.jar"
export ECJ="$HOME/ecj-3.38.0.jar"
export KEYSTORE="$HOME/rf-sign.p12"
# Apenas na primeira compilação
keytool -genkeypair -alias rf -keystore "$KEYSTORE" -keyalg RSA -keysize 3072 -validity 10000
read -rs STOREPASS
export STOREPASS
bash build.sh
```

O resultado é out/RF-Gestao.apk. O script verifica a assinatura com apksigner.

## Teste de interface

Execute `node compile.js` e `python -m http.server 8361 --bind 127.0.0.1 -d out/assets`. Em outro terminal com Playwright para Python e Chromium instalados, rode `python smoke.py`. A variável CHROMIUM permite usar um executável local.

O teste usa um perfil temporário, sem acessar dados do aparelho. Exercita o fluxo de venda, persistência, geração de QR, cancelamento, bloqueio por idade, acesso e estoque insuficiente.

## Créditos

Opal e opal-runtime (MIT), QR Code Generator de Kazuhiko Arase (MIT). A marca RF WALLMARKET identifica a interface de referência.
