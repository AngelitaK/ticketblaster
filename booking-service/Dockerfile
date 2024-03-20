# Build stage
FROM maven:3.9.6-amazoncorretto-21-al2023 AS build

WORKDIR /app

# Copy pom.xml and download dependencies
COPY pom.xml /app
# If the project has any other dependency descriptor or specific profiles, ensure they are correctly referenced here
RUN mvn dependency:go-offline
# Copy source code and package the application
COPY src /app/src
RUN mvn clean package -DskipTests

#RUN cp /app/target/*.jar app.jar
#ENTRYPOINT ["java", "-Djava.security.egd=file:/dev/./urandom", "-jar", "app.jar"]

## Run stage
FROM amazoncorretto:21-alpine3.19
WORKDIR /app

# Copy the JAR from the build stage
COPY --from=build /app/target/*.jar app.jar

EXPOSE 8080

ENTRYPOINT ["java", "-Djava.security.egd=file:/dev/./urandom", "-jar", "app.jar"]
