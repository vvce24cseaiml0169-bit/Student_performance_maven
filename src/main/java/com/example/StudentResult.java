package com.example;

public class StudentResult {

    public int calculateTotal(int[] marks) {
        validateMarks(marks);
        int total = 0;
        for (int mark : marks) {
            total += mark;
        }
        return total;
    }

    public double calculateAverage(int[] marks) {
        validateMarks(marks);
        return (double) calculateTotal(marks) / marks.length;
    }

    public String calculateGrade(double average) {
        if (average < 0 || average > 100) {
            throw new IllegalArgumentException("Average must be between 0 and 100.");
        }
        if (average >= 90) return "A";
        if (average >= 75) return "B";
        if (average >= 60) return "C";
        if (average >= 40) return "D";
        return "Fail";
    }

    public String getResult(int[] marks) {
        validateMarks(marks);
        for (int mark : marks) {
            if (mark < 35) return "Fail";
        }
        return "Pass";
    }

    private void validateMarks(int[] marks) {
        if (marks == null || marks.length == 0) {
            throw new IllegalArgumentException("Please provide marks for at least one subject.");
        }
        for (int mark : marks) {
            if (mark < 0 || mark > 100) {
                throw new IllegalArgumentException("Each mark must be between 0 and 100.");
            }
        }
    }

    public static void main(String[] args) {
        StudentResult calculator = new StudentResult();
        int[] marks = {90, 82, 76, 88, 94};

        int total = calculator.calculateTotal(marks);
        double average = calculator.calculateAverage(marks);
        String grade = calculator.calculateGrade(average);
        String result = calculator.getResult(marks);

        System.out.println("===== STUDENT RESULT =====");
        System.out.println("Marks: 90, 82, 76, 88, 94");
        System.out.println("Total: " + total);
        System.out.printf("Average: %.2f%n", average);
        System.out.println("Grade: " + grade);
        System.out.println("Result: " + result);
    }
}
