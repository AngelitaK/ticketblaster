<h4>TicketBlaster Authentication Service</h4>
<h6>Overview</h6>

This service makes use of native user accounts, Google OAuth 2.0, and GitHub OAuth 2.0 to authenticate users.

<h6>Authentication Process</h6>

<h6>Project File Structure</h6>
<pre>
C:.
├── database
│   ├── 01-init.sh
│   ├── 02-schema.sql
│   ├── 03-mock-data.sql
│   ├── 04-new-user.sql
│   └── Dockerfile
│
├── src
│   ├── main
│   │   ├── java
│   │   │   └── live
│   │   │       └── freegpa
│   │   │           └── auth
│   │   │               └── authenticationservice
│   │   │                   ├── config/     # Configuration classes (e.g., SecurityConfig)
│   │   │                   ├── controller/ # REST Controllers
│   │   │                   ├── service/    # Service layer classes
│   │   │                   ├── repository/ # Repositories for JPA
│   │   │                   ├── model/      # Domain models or entities
│   │   │                   ├── dto/        # Data Transfer Objects
│   │   │                   ├── exception/  # Custom exceptions and handlers
│   │   │                   ├── util/       # Utility classes
│   │   │                   └── AuthenticationServiceApplication.java
│   │   │
│   │   └── resources
│   │       ├── static/  # Static resources for web pages.
│   │       ├── templates/  # Web pages
│   │       └── application.properties
│   │
│   └── test
│       └── java
│           └── live
│               └── freegpa
│                   └── tickerblasterauthservice
│                       └── TickerblasterAuthServiceApplicationTests.java
│
├── .env.local
├── .gitignore
├── build.gradle.kts
├── docker-compose.yml
├── Dockerfile
├── gradlew
├── gradlew.bat
├── HELP.md
├── README.md
└── settings.gradle.kts
</pre>

<h6> Package Structure: </h6>
<ul>
    <li>Configurations: Spring configuration classes.</li>
    <li>Controllers: For handling HTTP requests.</li>
    <li>DTOs (Data Transfer Objects): Used for transferring data to and from your API endpoints.</li>
    <li>Exceptions: Custom exceptions and exception handlers.</li>
    <li>Models: Represent your data entities.</li>
    <li>Repositories: Interface with the database (used with Spring Data JPA).</li>
    <li>Services: Contain business logic.</li>
    <li>Utilities: Common utilities or helper classes.</li>
</ul>
