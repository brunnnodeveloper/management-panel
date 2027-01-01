# management-panel service

<p align="center">
  <a href="https://brunnnodeveloper.github.io/management-panel/demo/"><img src="docs/media/preview.png" width="320" alt="Mobile dashboard with sample orders, paid revenue and low stock alerts"></a>
</p>

An offline Android dashboard for small stores. Set stock thresholds, create orders and track paid revenue on one device. Built with Ruby, Opal and Android WebView.

[**Download the signed APK**](https://raw.githubusercontent.com/brunnnodeveloper/management-panel/main/downloads/management-panel.apk) · [**Try the demo in English or Brazilian Portuguese**](https://brunnnodeveloper.github.io/management-panel/demo/) · [**Watch the narrated tour at 2×**](https://brunnnodeveloper.github.io/management-panel/#tour)

**Buying a custom version?** [Contact the developer at brunnojob.tech](https://brunnojob.tech/) for implementation, branding and integration inquiries.

## See a sale from start to finish

Select either animation to open the interactive demo. Use sample data. The browser and Android app keep separate local records.

### 1. Add a product

Create a category, set the unit price to R$ 24.90 and enter five units. Set the low stock threshold to three.

[![Animated product setup showing the price, stock and restock threshold](docs/media/catalog.gif)](https://brunnnodeveloper.github.io/management-panel/demo/)

### 2. Sell two units and record the payment

Save a pending order for two mugs. Stock drops to three and triggers a restock alert. Mark the order paid to add R$ 49.80 to revenue. Cancelling a pending order instead restores the stock.

[![Animated order and payment workflow showing stock and revenue changes](docs/media/orders.gif)](https://brunnnodeveloper.github.io/management-panel/demo/)

## Download and install on Android

1. On Android 8.0 or later, update Android System WebView and open [the APK download](https://raw.githubusercontent.com/brunnnodeveloper/management-panel/main/downloads/management-panel.apk).
2. Save **management-panel.apk**. The source code archives are for developers.
3. Open the APK from **Downloads**. If prompted, allow installation from this source, then tap **Install**. Disable that permission again afterward.
4. Open **management-panel service**. The installed app uses Brazilian Portuguese and Brazilian reais. Swipe the tabs horizontally to reach all sections.
5. Set your business name in **Minha conta**, add a category in **Categorias**, then a product in **Produtos**. Use **Pedido** for a sale and **Pagamentos → Receber** to record payment.

For updates, install over the existing app. Uninstalling or clearing storage deletes your records. The APK needs no internet permission.

**Version 1.1 APK SHA-256**

```text
25b2648ca2acc7af46c8e4510f6541b2f8214f2fcaa84f374b65980189051a50
```

## What the app tracks

| Area | Behavior |
| --- | --- |
| Operations and locations | Group locations by operation and display a local QR identifier for each location. |
| Inventory | Edit products and quantities, monitor low stock and flag age-restricted sales. |
| Orders and payments | Record one product per order, reject unavailable quantities and calculate revenue from paid orders. |
| Residences and activity | Log arrivals, departures, stock changes and blocked sales on the device. |

Payments are manual records. The app does not transfer funds, issue tax documents, verify identities or unlock doors. Age checks rely on the operator. The local profile has no authentication, cross-device sync or backup. Avoid sensitive data. The activity log is editable by anyone with storage access.

## Build from source

Use Linux with Node.js 22+, JDK 21, Android SDK Platform 35, Build Tools 35.0.0, Eclipse ECJ 3.38.0 and zip. Set ANDROID_HOME to your SDK directory. Keep signing keys outside the repository.

```bash
npm ci
export BT="$ANDROID_HOME/build-tools/35.0.0"
export ANDROID_JAR="$ANDROID_HOME/platforms/android-35/android.jar"
export ECJ="$HOME/ecj-3.38.0.jar"
export KEYSTORE="$HOME/management-panel.p12"
# Generate your own key only once.
keytool -genkeypair -alias panel -keystore "$KEYSTORE" -keyalg RSA -keysize 3072 -validity 10000
read -rs STOREPASS
export STOREPASS
bash build.sh
```

The build verifies the signature and writes **out/management-panel.apk**. A build signed with your own key cannot update the official APK. Use a separate device or emulator for development.

## Test the interface

Run `npm ci --ignore-scripts` and then `node compile.js` to compile the Ruby source for the Android assets and bilingual demo. Serve the mobile assets with `python -m http.server 8361 --bind 127.0.0.1 -d out/assets`. In a second terminal with Python Playwright and Chromium installed, run `python smoke.py`. Set CHROMIUM to use a local browser executable.

The test covers order creation, local persistence, QR generation, cancellation, minimum age checks and insufficient stock. GitHub Pages serves the landing page and bilingual demo from the root of **main**.

## License

[MIT](LICENSE). See [third-party notices](THIRD_PARTY.txt) for Opal and the QR generator.

For the web checks, serve the repository root on port 8361 after compilation and run `python web_smoke.py`. These checks switch languages during an order, verify theme persistence and exercise the demo at four screen widths.
