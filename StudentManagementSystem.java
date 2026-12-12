
import java.util.ArrayList;
import java.util.Scanner;

// Student Class
class Student {
    int id;
    String name;
    String course;
    double marks;

    // Constructor
    Student(int id, String name, String course, double marks) {
        this.id = id;
        this.name = name;
        this.course = course;
        this.marks = marks;
    }

    // Display Student Details
    void display() {
        System.out.println("--------------------------------");
        System.out.println("Student ID : " + id);
        System.out.println("Name       : " + name);
        System.out.println("Course     : " + course);
        System.out.println("Marks      : " + marks);
        System.out.println("--------------------------------");
    }
}

// Main Class
public class StudentManagementSystem {

    static ArrayList<Student> students = new ArrayList<>();
    static Scanner sc = new Scanner(System.in);

    // Read Integer Safely
    static int readInt(String message) {
        while (true) {
            System.out.print(message);

            if (sc.hasNextInt()) {
                int value = sc.nextInt();
                sc.nextLine();
                return value;
            } else {
                System.out.println("Please enter a valid number!");
                sc.nextLine();
            }
        }
    }

    // Read Marks Safely
    static double readMarks(String message) {
        while (true) {
            System.out.print(message);

            if (sc.hasNextDouble()) {
                double marks = sc.nextDouble();
                sc.nextLine();

                if (marks >= 0 && marks <= 100) {
                    return marks;
                }

                System.out.println("Marks must be between 0 and 100.");
            } else {
                System.out.println("Please enter valid marks!");
                sc.nextLine();
            }
        }
    }

    // Add Student
    static void addStudent() {

        int id = readInt("Enter Student ID: ");

        if (id <= 0) {
            System.out.println("Student ID must be positive!");
            return;
        }

        for (Student s : students) {
            if (s.id == id) {
                System.out.println("Student ID already exists!");
                return;
            }
        }

        System.out.print("Enter Name: ");
        String name = sc.nextLine().trim();

        System.out.print("Enter Course: ");
        String course = sc.nextLine().trim();

        if (name.isEmpty() || course.isEmpty()) {
            System.out.println("Name and Course cannot be empty!");
            return;
        }

        double marks = readMarks("Enter Marks: ");

        students.add(new Student(id, name, course, marks));

        System.out.println("Student added successfully!");
    }

    // View All Students
    static void viewStudents() {

        if (students.isEmpty()) {
            System.out.println("No student records found.");
            return;
        }

        System.out.println("\n===== STUDENT DETAILS =====");

        for (Student s : students) {
            s.display();
        }
    }

    // Search Student
    static void searchStudent() {

        int id = readInt("Enter Student ID to search: ");

        for (Student s : students) {
            if (s.id == id) {
                System.out.println("Student Found!");
                s.display();
                return;
            }
        }

        System.out.println("Student not found!");
    }

    // Update Student
    static void updateStudent() {

        int id = readInt("Enter Student ID to update: ");

        for (Student s : students) {

            if (s.id == id) {

                System.out.print("Enter New Name: ");
                String name = sc.nextLine().trim();

                System.out.print("Enter New Course: ");
                String course = sc.nextLine().trim();

                if (name.isEmpty() || course.isEmpty()) {
                    System.out.println("Name and Course cannot be empty!");
                    return;
                }

                double marks = readMarks("Enter New Marks: ");

                // Update after validation
                s.name = name;
                s.course = course;
                s.marks = marks;

                System.out.println("Student updated successfully!");
                return;
            }
        }

        System.out.println("Student not found!");
    }

    // Delete Student
    static void deleteStudent() {

        int id = readInt("Enter Student ID to delete: ");

        boolean removed = students.removeIf(s -> s.id == id);

        if (removed) {
            System.out.println("Student deleted successfully!");
        } else {
            System.out.println("Student not found!");
        }
    }

    // Main Method
    public static void main(String[] args) {

        while (true) {

            System.out.println("\n===== STUDENT MANAGEMENT SYSTEM =====");
            System.out.println("1. Add Student");
            System.out.println("2. View Students");
            System.out.println("3. Search Student");
            System.out.println("4. Update Student");
            System.out.println("5. Delete Student");
            System.out.println("6. Exit");

            int choice = readInt("Enter your choice: ");

            switch (choice) {

                case 1:
                    addStudent();
                    break;

                case 2:
                    viewStudents();
                    break;

                case 3:
                    searchStudent();
                    break;

                case 4:
                    updateStudent();
                    break;

                case 5:
                    deleteStudent();
                    break;

                case 6:
                    System.out.println(
                        "Thank you for using Student Management System!"
                    );
                    sc.close();
                    return;

                default:
                    System.out.println("Invalid choice. Try again!");
            }
        }
    }
}
