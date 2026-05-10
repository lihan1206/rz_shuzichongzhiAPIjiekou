FROM docker.m.daocloud.io/library/maven:3.9.6-eclipse-temurin-17 AS builder
WORKDIR /app
COPY settings.xml /usr/share/maven/ref/settings.xml
COPY pom.xml .
COPY src ./src
RUN mvn -s /usr/share/maven/ref/settings.xml -DskipTests package

FROM docker.m.daocloud.io/library/maven:3.9.6-eclipse-temurin-17
WORKDIR /app
COPY --from=builder /app/target/recharge-api-1.0.0.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
