package com.example;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class StudentResultTest {

    private final StudentResult calculator = new StudentResult();

    @Test
    void calculatesTotalCorrectly() {
        assertEquals(400, calculator.calculateTotal(new int[]{90, 80, 70, 80, 80}));
    }

    @Test
    void calculatesAverageCorrectly() {
        assertEquals(80.0, calculator.calculateAverage(new int[]{90, 80, 70, 80, 80}));
    }

    @Test
    void assignsGradeAForHighAverage() {
        assertEquals("A", calculator.calculateGrade(92));
    }

    @Test
    void assignsFailWhenAverageIsBelowForty() {
        assertEquals("Fail", calculator.calculateGrade(35));
    }

    @Test
    void returnsPassWhenAllSubjectsArePassed() {
        assertEquals("Pass", calculator.getResult(new int[]{75, 80, 65}));
    }

    @Test
    void returnsFailWhenAnySubjectIsBelowThirtyFive() {
        assertEquals("Fail", calculator.getResult(new int[]{75, 30, 65}));
    }

    @Test
    void rejectsMarksOutsideValidRange() {
        assertThrows(IllegalArgumentException.class,
                () -> calculator.calculateTotal(new int[]{80, 120}));
    }
}
