package com.sample.demo.app.service;

import com.sample.demo.app.dao.StudentRepository;
import com.sample.demo.app.model.Student;
import org.springframework.stereotype.Service;

import java.util.Collection;
import java.util.concurrent.atomic.AtomicLong;

@Service
public class StudentService {

    private final StudentRepository studentRepository;
    private final AtomicLong nextId = new AtomicLong(1000);

    public StudentService(StudentRepository studentRepository) {
        this.studentRepository = studentRepository;
    }

    public Collection<Student> findAll() {
        return studentRepository.findAll();
    }

    public Student save(Student student) {
        if (student.getId() == null) {
            student.setId(nextId.getAndIncrement());
        }
        return studentRepository.save(student);
    }

    public Student findById(Long id) {
        return studentRepository.findById(id).orElse(null);
    }

    public Student update(Long id, Student student) {
        if (!studentRepository.existsById(id)) {
            return null;
        }
        student.setId(id);
        return studentRepository.save(student);
    }

    public boolean delete(Long id) {
        if (!studentRepository.existsById(id)) {
            return false;
        }
        studentRepository.deleteById(id);
        return true;
    }

    public void deleteAll() {
        studentRepository.deleteAll();
    }
}
