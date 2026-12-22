
pipeline {
    agent any

    tools {
        maven 'Maven3'
    }

    stages {

        stage('GitHub Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Build and Test') {
            steps {
                bat 'mvn clean package'
            }
        }

        stage('SonarQube Analysis') {
            steps {
                withSonarQubeEnv('SonarQube-Local') {
                    bat 'mvn org.sonarsource.scanner.maven:sonar-maven-plugin:5.3.0.6276:sonar -Dsonar.projectKey=student-performance-maintance'
                }
            }
        }

        stage('Docker Build') {
            steps {
                bat '''
                "C:\\Users\\nanda\\AppData\\Local\\Programs\\DockerDesktop\\resources\\bin\\docker.exe" build -t student-result-management:latest .
                '''
            }
        }
    }

    post {
        success {
            echo 'SUCCESS: Maven build, tests, SonarQube analysis and Docker image creation completed!'
        }

        failure {
            echo 'FAILURE: Check the failed pipeline stage.'
        }
    }
}
