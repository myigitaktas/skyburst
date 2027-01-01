# Builds either Java service: docker build --build-arg SERVICE=event-service .
FROM maven:3.10.2-eclipse-temurin-27 AS build
ARG SERVICE
WORKDIR /src
# Dependencies change less often than code, so they get a layer of their own.
COPY pom.xml .
COPY notice-contract/pom.xml notice-contract/
COPY ingest-service/pom.xml ingest-service/
COPY event-service/pom.xml event-service/
RUN mvn -B -q dependency:go-offline -pl ${SERVICE} -am -DexcludeArtifactIds=notice-contract
COPY notice-contract/src notice-contract/src
COPY ${SERVICE}/src ${SERVICE}/src
RUN mvn -B -q package -pl ${SERVICE} -am -DskipTests \
 && java -Djarmode=tools -jar ${SERVICE}/target/${SERVICE}-*.jar extract --destination /app \
 && mv /app/${SERVICE}-*.jar /app/service.jar

FROM eclipse-temurin:25-jre-alpine
# Fixes that are newer than the base image.
RUN apk upgrade --no-cache
RUN adduser -S -u 10001 skyburst
WORKDIR /app
COPY --from=build /app/lib lib
COPY --from=build /app/service.jar .
USER 10001
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=60", "-jar", "service.jar"]
