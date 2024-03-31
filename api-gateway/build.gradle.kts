plugins {
	java
	id("org.springframework.boot") version "3.2.3"
	id("io.spring.dependency-management") version "1.1.4"
}

group = "live.freegpa.msa"
version = "0.0.1-SNAPSHOT"

java {
	sourceCompatibility = JavaVersion.VERSION_21
}

configurations {
	compileOnly {
		extendsFrom(configurations.annotationProcessor.get())
	}
}

repositories {
	mavenCentral()
}

extra["springCloudVersion"] = "2023.0.0"

dependencies {
//	implementation("org.springframework.boot:spring-boot-starter-actuator:3.2.4")
//	implementation("org.springframework.security:spring-security-core:6.2.3")
	implementation("org.springframework:spring-web:6.1.5")
//	implementation("org.springframework.boot:spring-boot-starter-security:3.2.4")
	implementation("org.springframework.boot:spring-boot-starter-webflux:3.2.4")
//	implementation("org.springframework.cloud:spring-cloud-bus:4.1.0")
//	implementation("org.springframework.cloud:spring-cloud-starter-circuitbreaker-reactor-resilience4j:3.1.0")
//	implementation("org.springframework.cloud:spring-cloud-starter-consul-config:4.1.0")
//	implementation("org.springframework.cloud:spring-cloud-starter-consul-discovery:4.1.0")
	implementation("com.google.guava:guava:33.1.0-jre")
	implementation("org.apache.commons:commons-collections4:4.4")
//	implementation(dependencyNotation = "org.springframework.cloud:spring-cloud-starter-contract-stub-runner:4.1.1")
	implementation("org.springframework.cloud:spring-cloud-starter-gateway:4.1.1")
//	implementation("org.springframework.cloud:spring-cloud-starter-vault-config:4.1.0")
//	implementation("org.springframework.cloud:spring-cloud-stream-binder-rabbit:4.1.0")
	implementation("com.fasterxml.woodstox:woodstox-core:6.6.1")
	implementation("com.thoughtworks.xstream:xstream:1.4.20")
	implementation("org.apache.httpcomponents:httpclient:4.5.14")

	compileOnly("org.projectlombok:lombok")

	developmentOnly("org.springframework.boot:spring-boot-devtools")

	annotationProcessor("org.projectlombok:lombok")

	testImplementation("org.springframework.boot:spring-boot-starter-test")
	testImplementation("org.springframework.amqp:spring-rabbit-test")
	testImplementation("org.springframework.security:spring-security-test")
}

dependencyManagement {
	imports {
		mavenBom("org.springframework.cloud:spring-cloud-dependencies:${property("springCloudVersion")}")
	}
}

tasks.withType<Test> {
	useJUnitPlatform()
}
