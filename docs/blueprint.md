# **App Name**: Kweza Power

## Core Features:

- User Account Creation: User-friendly mobile application (Flutter) for account creation with username, password, meter number, and phone number, including phone number verification via OTP.
- Mobile Money Recharge: Mobile money token purchase with automatic meter recharge triggered via the Flutter app. Purchase uses meter number tied to the account. Full backend integration for transaction processing.
- Role-Based Access Control: Role-based access (user, REG dispatch, admin, super admin) implemented in the Flutter app. Full backend logic to enforce permissions.
- User Dashboard: User dashboard (Flutter) showing current electrical balance, daily consumption statistics (with charts), and purchase history, factoring in time-of-month pricing. Backend APIs for data retrieval and processing.
- Notification System: Notification system for low balance (push notifications + SMS), integrating Firebase Cloud Messaging and a real SMS provider (Twilio or MTN Messaging). Full backend queues and delivery mechanisms.
- Theft Detection: Electricity theft detection using real-time consumption monitoring and anomaly detection tool. Differentiates theft from normal fluctuations using data patterns. Triggers alerts and automatic disconnection (REG dispatch action). Precise GPS data stored for theft locations. AI-powered analysis with full data pipeline.
- Utility Dashboard: REG dispatch dashboard in React for managing user accounts, viewing theft alerts on a map (with geo-analytics, cluster markers, heatmaps), and remotely disconnecting/reconnecting meters. Full backend APIs for control and monitoring.

## Style Guidelines:

- Primary color: Vibrant green (#3CB371) evoking energy and sustainability, vital for power management.
- Background color: Light green (#E5F8ED), softly desaturated to create a calming, efficient atmosphere.
- Accent color: Analogous blue (#7DF9FF), contrasting brightness and saturation will draw users to key interactive elements.
- Body and headline font: 'PT Sans' (sans-serif) blends modern design with approachability.
- Consistent use of flat, minimalist icons for clear communication within the app. Icons should intuitively represent functionality.
- Sidebar navigation for primary sections; clean dashboard layouts; map views integrated into REG dispatch panel.
- Subtle transitions and loading animations. For example, meter recharge success can be animated with smooth transitions and color changes. All animations should contribute to ease of use.