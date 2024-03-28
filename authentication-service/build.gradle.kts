plugins {
	java
	id("org.springframework.boot") version "3.2.3"
	id("io.spring.dependency-management") version "1.1.4"
}

group = "live.freegpa.auth"
version = "0.0.1-SNAPSHOT"

java {
	sourceCompatibility = JavaVersion.VERSION_21
}

repositories {
	mavenCentral()
}

dependencies {
	// Standard dependencies
	implementation("io.jsonwebtoken:jjwt-api:0.12.5")
	implementation("io.jsonwebtoken:jjwt-impl:0.12.5")
	implementation("io.jsonwebtoken:jjwt-jackson:0.12.5")
	implementation("org.projectlombok:lombok:1.18.28")
	implementation("org.springdoc:springdoc-openapi-starter-webmvc-ui:2.2.0")
	implementation("org.springframework.boot:spring-boot-starter-data-jpa:3.2.3")
	implementation("org.springframework.boot:spring-boot-starter-oauth2-client:3.2.3")
	implementation("org.springframework.boot:spring-boot-starter-security:3.2.3")
	implementation("org.springframework.boot:spring-boot-starter-thymeleaf:3.2.3")
	implementation("org.springframework.boot:spring-boot-starter-web:3.2.3")
	implementation("org.thymeleaf.extras:thymeleaf-extras-springsecurity6:3.1.2.RELEASE")

	// Database connector dependencies
	runtimeOnly("com.mysql:mysql-connector-j:8.2.0")

	// Hot reloading capabilities
	runtimeOnly("org.springframework.boot:spring-boot-devtools:3.2.3")

	// Testing dependencies
    testImplementation("org.springframework.boot:spring-boot-starter-test:3.2.3")
	testImplementation("org.springframework.security:spring-security-test:6.2.2")
}

tasks.withType<Test> {
	useJUnitPlatform()
}
