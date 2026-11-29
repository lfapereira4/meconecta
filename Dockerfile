# ---------- Etapa 1: compila o backend (Maven + Java 21) ----------
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app

# Copia so o pom primeiro para aproveitar o cache das dependencias
COPY pom.xml .
RUN mvn -q -B dependency:go-offline

COPY src ./src
RUN mvn -q -B -DskipTests package

# ---------- Etapa 2: imagem final, so com o Java e o .jar ----------
FROM eclipse-temurin:21-jre
WORKDIR /app

RUN useradd --system --uid 1001 meconecta
COPY --from=build /app/target/*.jar app.jar
USER meconecta

EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
