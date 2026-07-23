GYM INTEGRATION HUB PROJECT REPORT AND DOCUMENTATION

**PROJECT ARCHITECTURE AND DESIGN DECISIONS**

Project Layout
The project is built as a clean, split-folder workspace containing two distinct areas: a backend folder and a mobile folder. This division keeps the core logic of the data server completely independent from the visual interface. It allows for faster testing cycles and ensures that changes made to the user interface do not accidentally impact data processing rules.

Rigid Type Systems and Validation
To prevent common software bugs and unexpected crashes, the entire system is built using strict TypeScript rules. We have entirely banned the use of loose types. Instead, explicit structural schemas define the exact shape of an Integration profile, a Webhook registration, and a Synchronization Job. This strict type boundary prevents bad or missing input data from passing through the application layers undetected.

Optimized In-Memory Storage
For data storage, the application leverages native JavaScript Map structures rather than plain lists or arrays. This architectural choice guarantees instant record lookups, enforces completely unique data keys, and handles data changes cleanly during simultaneous user interactions.

Secure Identity Tracking
The project utilizes the modern, built-in Node web cryptography system to generate string identities rather than basic mathematical randomizers. This guarantees completely unique, secure, and collision-resistant identification strings for both background sync processes and newly registered webhook routes.

Background Data Processing Simulation
Data syncing operates through an independent asynchronous approach. When a sync request is made, the backend acknowledges it immediately to keep the interface fast and responsive. The actual data processing runs in the background. The mobile client tracks this processing status through a short-interval network check, allowing the interface to stay live and animate gracefully while the process runs.

**SETUP AND EXECUTION INSTRUCTIONS**

To run this application, make sure you have standard Node.js installed on your computer.

How to Run the Backend Data Server:

1.Open your terminal window and move into the backend directory.Run the command: npm install (This installs the necessary underlying tools).

2.Run the command: npm test (This executes the automated test suite to confirm code safety).

3.Run the command: npm start (This boots up the active data server on your machine at port 3000).

How to Run the Mobile Application Interface:

1.Open a new, separate terminal window and move into the mobile directory.Run the command: npm install (This downloads the user interface dependencies).

2.Run the command: npx expo start --web (This launches the app directly inside your local computer web browser for easy testing).

**API NETWORK ENDPOINT DOCUMENTATION**

All system web paths are grouped under the main web prefix: /api

Integrations Management Engine

GET Request to /api/integrations
This fetches the entire configuration list of third-party platforms along with their active sync states.
Example Input: None required.
Example Output: A list containing individual platform entries showing the platform id, name, connection status, and the exact timestamp it was last updated.

POST Request to /api/integrations/id/connect
This changes the network status of a platform to connected and sets its initial sync timing.
Example Input: Pass the platform key directly in the web link, such as "strava".
Example Output: An object displaying that specific platform profile updated to a connected state.

**Background Synchronization Queue**

POST Request to /api/sync/trigger
This requests a platform data sync to run in the background.
Example Input: A message body containing the integrationId and the targeted dataType, like "workouts".
Example Output: A confirmation state showing a unique job id string and an initial status of "pending"

.GET Request to /api/sync/jobId/status
This checks the exact ongoing progress of an active background synchronization operation.
Example Input: Pass the unique job id string directly in the web link.
Example Output: A simple object showing the matching job id alongside its updated status, which will read "completed" after three seconds.

**Webhook Event Manager**

POST Request to /api/webhooks
This establishes an active webhook listener route to send out live platform updates.
Example Input: A message body containing the targeted integrationId, the eventType string, and the specific callbackUrl link where data should be sent.
Example Output: A created confirmation listing a unique webhook identity string along with all your configured routing details.

DELETE Request to /api/webhooks/id
This completely removes an active webhook listener route from the system memory.
Example Input: Pass the unique webhook identity string directly in the web link.
Example Output: A confirmation message showing a success value of true alongside a message stating that the webhook was successfully removed.
