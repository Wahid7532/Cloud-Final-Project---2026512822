# SenseCloud – S23: Ginseng Drying Room Monitoring System

**Cloud Computing Final Project**

## 1. Student Information

| Item | Details |
|---|---|
| Student Name | Ferdous MD Wahid (페르도우스 엠디 와히드) |
| Student ID | 2026512822 |
| University | Kyungsung University |
| Course | Cloud Computing |
| Project Name | SenseCloud |
| Scenario | S23 – Ginseng Drying Room |
| Device ID | `s23-2026512822` |
| Telemetry Interval | 45 seconds |

## 2. Project Overview

SenseCloud is an Azure-based IoT monitoring system designed for a ginseng drying room.

The system monitors temperature and relative humidity using an ESP32-S3 microcontroller and a DHT22 sensor. Sensor readings are transmitted to Azure IoT Hub using MQTT over TLS.

Azure Functions process incoming telemetry, calculate Vapour Pressure Deficit (VPD), determine the drying status, and store readings in Azure Cosmos DB.

A web-based dashboard displays sensor readings, VPD, drying status, and device monitoring information. Azure SignalR is used for live dashboard communication.

The system also includes cloud-based email alert functionality using Azure Event Grid and Logic Apps, with an additional silent-device monitoring requirement using Azure Monitor.

## 3. System Architecture

### Architecture Diagram

```mermaid
flowchart TD
    A[Wokwi Simulator]
    B[ESP32-S3 + DHT22]
    C[Azure IoT Hub]
    D[Blob Storage]
    E[processTelemetry Function]
    F[Calculate VPD and Status]
    G[Azure Cosmos DB]
    H[Readings HTTP API]
    I[Azure SignalR]
    J[Web Dashboard]
    K[Event Grid]
    L[Azure Logic App]
    M[Email Alert]
    N[Azure Monitor]
    O[Silent Device Alert]

    A --> B
    B --> C
    C --> D
    C --> E
    E --> F
    F --> G
    G --> H
    H --> J
    E --> I
    I --> J
    C --> K
    K --> L
    L --> M
    N --> O
```

*Note: This diagram represents the intended complete architecture. Individual connections and services must be verified before claiming full deployment.*

## 4. Technologies Used

- ESP32-S3
- DHT22 Temperature and Humidity Sensor
- Wokwi IoT Simulator
- MQTT over TLS
- Azure IoT Hub
- Azure Functions
- Azure Cosmos DB
- Azure Blob Storage
- Azure SignalR Service
- Azure Event Grid
- Azure Logic Apps
- Azure Monitor
- HTML, CSS and JavaScript
- Chart.js
- GitHub

## 5. Device Configuration

| Parameter | Configuration |
|---|---|
| Microcontroller | ESP32-S3 |
| Sensor | DHT22 |
| Device ID | s23-2026512822 |
| IoT Hub | Wahid330.azure-devices.net |
| Communication Protocol | MQTT over TLS |
| Port | 8883 |
| Sending Interval | 45 seconds |
| Scenario Field | S23 |
| Temperature | Celsius |
| Humidity | Percentage |

Every telemetry message must include:

- deviceId
- scenario
- temperature
- humidity

Message content type: `application/json`

Message encoding: `utf-8`

## 6. Derived Metric: Vapour Pressure Deficit (VPD)

The S23 scenario requires calculating Vapour Pressure Deficit (VPD) to monitor the ginseng drying environment.

### Saturation Vapour Pressure

\[
SVP=0.6108\times exp\left(\frac{17.27T}{T+237.3}\right)
\]

### Vapour Pressure Deficit

\[
VPD=SVP\times(1-RH/100)
\]

Where:

- T = Temperature in Celsius
- RH = Relative Humidity in percentage
- SVP = Saturation Vapour Pressure
- VPD = Vapour Pressure Deficit in kPa

The calculated VPD is rounded to two decimal places.

### Status Classification

| VPD | Status |
|---|---|
| Below 3 | SLOW DRYING |
| 3 to below 8 | DRYING |
| 8 or higher | OVER-DRYING |

### Test Vectors

| Temperature | Humidity | Expected VPD | Expected Status |
|---|---|---|---|
| 45°C | 30% | 6.71 kPa | DRYING |
| 40°C | 70% | 2.21 kPa | SLOW DRYING |

These test vectors are used to verify the scenario calculation.

## 7. Database Configuration

Azure Cosmos DB is used to store processed sensor readings.

| Parameter | Value |
|---|---|
| Database | iotdb |
| Container | telemetry |
| Derived Metric Field | vpd |
| Status Field | status |

Expected document fields include:

- deviceId
- scenario
- temperature
- humidity
- vpd
- status
- highTemp
- receivedAt

The `highTemp` field represents the temperature threshold condition where temperature exceeds 30°C, if retained from the earlier lab implementation.

## 8. Azure Functions

### processTelemetry

Responsibilities:

- Receive incoming IoT Hub telemetry.
- Extract temperature and humidity.
- Calculate VPD.
- Determine drying status.
- Store processed readings in Cosmos DB.
- Publish live telemetry for dashboard updates.

### Readings API

Responsibilities:

- Retrieve recent telemetry from Cosmos DB.
- Return readings in JSON format.
- Provide data to the web dashboard.
- Support cross-origin requests (CORS).

### SignalR Negotiate

Responsibilities:

- Provide SignalR connection information.
- Allow the dashboard to establish a SignalR connection.
- Support real-time telemetry updates.

**Current development note:** SignalR negotiation and dashboard connectivity have been tested, but a 500 Internal Server Error and connection problems were encountered during development. Successful live operation still requires verification.

## 9. Live Dashboard

The SenseCloud dashboard is designed to display:

- Current temperature
- Relative humidity
- Vapour Pressure Deficit (VPD)
- Drying status
- Device connection status
- Live telemetry updates
- Time since the last received reading

### Dashboard Status Colours

| Status | Colour |
|---|---|
| SLOW DRYING | Blue |
| DRYING | Green |
| OVER-DRYING | Red |

### Additional Dashboard Widget

The S23 scenario requires a live last-reading timer.

Requirements:

- Update every second.
- Calculate elapsed time since the latest telemetry.
- Turn red when elapsed time exceeds 100 seconds.
- Reset when a new reading arrives.

## 10. Alert Configuration

### Temperature Alert

Email notification is required when temperature falls outside the 38°C to 55°C range.

| Parameter | Value |
|---|---|
| Alert Condition | Temperature below 38°C or above 55°C |
| Event Grid Filter | NumberNotInRange |
| Filter Field | data.body.temperature |
| Lower Boundary | 38 |
| Upper Boundary | 55 |

Required email subject:

`[S23] Ginseng ALERT: <temperature> C, <humidity> %`

### Silent Device Alert

Azure Monitor is intended to detect when no telemetry is received for 10 minutes and send an email notification.

## 11. Problems Encountered During Development

The following development issues were encountered:

1. **MQTT Connection:** The ESP32-S3 initially experienced an MQTT connection failure with connection state -2. The MQTT connection configuration required troubleshooting.

2. **Azure Function API:** Function endpoints and access keys required configuration and verification.

3. **SignalR Negotiation:** The negotiation Function returned HTTP 500 Internal Server Error during testing.

4. **Dashboard Connection:** The dashboard encountered SignalR connection errors and API communication problems.

5. **Function Monitoring:** Azure Function log streaming was used to inspect Function execution and connection messages.

These issues were investigated during development. Final resolution and successful end-to-end verification must be documented with evidence.

## 12. Extension Feature

**Selected extension: To be confirmed.**

The selected extension will be documented here after implementation.

The final submission must explain:

- What the extension does.
- How it works.
- Why it was selected.
- How it integrates with the existing SenseCloud architecture.

## 13. Azure Resource Inventory

Complete this table using the actual resources in Azure Portal.

| Resource | Type | Region | Tier / Plan | Tags |
|---|---|---|---|---|
| Wahid330 | IoT Hub | Verify | Verify | Required |
| Function App | Azure Functions | Korea Central | Verify | Required |
| Cosmos DB | Azure Cosmos DB | Verify | Free tier / Verify | Required |
| Storage Account | Blob Storage | Verify | Verify | Required |
| SignalR Service | Azure SignalR | Verify | Verify | Required |
| Event Grid | Event Grid | Verify | Verify | Required |
| Logic App | Logic Apps | Verify | Verify | Required |
| Azure Monitor | Monitoring | Verify | Verify | Required |

Required resource tags:

- `course = cloud-final`
- `scenario = S23`

## 14. Repository Structure

```text
cloud-final-2026512822/
│
├── firmware/
│   ├── sketch.ino
│   ├── diagram.json
│   └── WOKWI_LINK.md
│
├── functions/
│   ├── processTelemetry/
│   ├── readings/
│   ├── negotiate/
│   └── extension/
│
├── dashboard/
│   └── index.html
│
├── logicapp/
│   └── workflow.json
│
├── docs/
│   └── evidence/
│
├── README.md
└── .gitignore
```

## 15. Project Evidence

The following evidence is required for final submission:

- [ ] Wokwi serial monitor showing telemetry transmission.
- [ ] IoT Hub metrics showing received messages.
- [ ] Blob Storage container showing archived telemetry.
- [ ] Cosmos DB document containing VPD and status.
- [ ] processTelemetry Function execution logs.
- [ ] Dashboard displaying live readings and status colours.
- [ ] Dashboard last-reading timer.
- [ ] Logic App temperature alert email.
- [ ] Azure Monitor silent-device alert email.
- [ ] Extension feature demonstration.
- [ ] Azure Cost Management credit screenshot.

All screenshots must hide passwords, API keys, connection strings and tokens.

## 16. Security

The GitHub repository must not contain:

- Azure connection strings.
- Primary or secondary keys.
- SharedAccessKey values.
- SAS tokens.
- Function access keys.
- Passwords.
- Email credentials.
- Private certificates.

Sensitive configuration must be supplied through secure environment variables or supported Azure configuration mechanisms.

The `.gitignore` file excludes local settings, environment files, credentials and dependency folders.

## 17. Demo Video

Demo video link:

https://drive.google.com/file/d/1wjHaa-e1vLNlYckLxbUXR9YqVb8TIBeR/view?usp=sharing

The video should demonstrate the complete pipeline from Wokwi to Azure and the live dashboard, including an alert email.

Maximum duration: 5 minutes.

## 18. Conclusion

SenseCloud S23 is designed to provide cloud-based environmental monitoring for ginseng drying operations.

By integrating IoT sensing, Azure cloud services, VPD calculation, real-time visualization and automated alerts, the project aims to help monitor drying conditions and identify environments that may lead to overly rapid drying.

The final deployment will be validated against the S23 scenario requirements and demonstrated during the Cloud Computing final defense.

---

**Student:** Ferdous MD Wahid  
**Student ID:** 2026512822  
**Scenario:** S23 – Ginseng Drying Room  
**Course:** Cloud Computing Final Project  
**University:** Kyungsung University
