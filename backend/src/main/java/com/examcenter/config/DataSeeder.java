package com.examcenter.config;

import com.examcenter.entity.ExamCenter;
import com.examcenter.entity.User;
import com.examcenter.repository.ExamCenterRepository;
import com.examcenter.repository.UserRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.io.InputStream;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {
    private final UserRepository users;
    private final ExamCenterRepository centers;
    private final PasswordEncoder enc;

    @Value("${admin.username:superadmin}")
    private String adminUser;
    @Value("${admin.password:changeme123}")
    private String adminPass;

    public DataSeeder(UserRepository users, ExamCenterRepository centers, PasswordEncoder enc) {
        this.users = users; this.centers = centers; this.enc = enc;
    }

    @Override
    public void run(String... args) throws Exception {
        if (users.findByUsername(adminUser).isEmpty()) {
            User u = new User();
            u.setUsername(adminUser);
            u.setPassword(enc.encode(adminPass));
            u.setRole("ADMIN");
            users.save(u);
            System.out.println("Seeded admin user: " + adminUser);
        }
        if (centers.count() == 0) {
            try (InputStream is = new ClassPathResource("centers.json").getInputStream()) {
                ObjectMapper m = new ObjectMapper().registerModule(new JavaTimeModule());
                List<ExamCenter> list = m.readValue(is, new TypeReference<>() {});
                centers.saveAll(list);
                System.out.println("Seeded " + list.size() + " exam centers");
            }
        }
    }
}