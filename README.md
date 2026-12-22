# Student Result Management

A beginner-friendly Java 17 + Maven project for a DevOps CI/CD laboratory.

## Features
- Calculates total and average marks.
- Assigns a grade based on average marks.
- Determines pass/fail status (35 marks required in each subject).
- Includes JUnit 5 unit tests.

## Requirements
- JDK 17 or later
- Maven 3.8 or later

## Run locally

Open Command Prompt in this folder and run:

```bash
mvn clean package
```

Run the application:

```bash
java -jar target/student-result-management-1.0.0.jar
```

Run tests only:

```bash
mvn test
```

## DevOps files
- `Dockerfile`: packages the built JAR into a Docker image.
- `Jenkinsfile`: starter Jenkins pipeline for checkout, Maven build/test, SonarQube analysis and Docker build.

## Important Jenkins setup
The Jenkinsfile expects a Maven tool named `Maven3` and a SonarQube server configuration named `SonarQube-Local`. Change these names if your Jenkins configuration uses different names.

Before running the Docker stage, replace `YOUR_DOCKERHUB_USERNAME` in the Jenkinsfile with your Docker Hub username. Docker Hub push and Slack notifications can be added after configuring Jenkins credentials and the Slack integration.

DevOps CI/CD Pipeline Testing
