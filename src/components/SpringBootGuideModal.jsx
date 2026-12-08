import React, { useState } from "react";
import { IconClose, IconCheckCircle, IconSparkles, IconShield } from "./Icons";

function SpringBootGuideModal({ isOpen, onClose }) {
  const [activeCodeTab, setActiveCodeTab] = useState("taskController");
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const copyCode = (code) => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const codeSnippets = {
    corsConfig: `// 1. CORS Configuration in Spring Boot
// File: src/main/java/com/example/demo/config/CorsConfig.java

package com.example.demo.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class CorsConfig implements WebMvcConfigurer {
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**")
                .allowedOrigins("http://localhost:5173") // Vite React Port
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                .allowedHeaders("*")
                .allowCredentials(true);
    }
}`,

    taskController: `// 2. Task Controller for Spring Boot Practice
// File: src/main/java/com/example/demo/controller/TaskController.java

package com.example.demo.controller;

import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/tasks")
@CrossOrigin(origins = "http://localhost:5173")
public class TaskController {

    // Simple in-memory list or inject TaskRepository
    private List<Map<String, Object>> tasks = new ArrayList<>();

    // GET /api/tasks -> Returns all tasks to React
    @GetMapping
    public List<Map<String, Object>> getAllTasks() {
        return tasks;
    }

    // POST /api/tasks -> Creates a new task sent by React
    @PostMapping
    public Map<String, Object> createTask(@RequestBody Map<String, Object> newTask) {
        newTask.put("id", System.currentTimeMillis());
        tasks.add(0, newTask);
        return newTask;
    }

    // PUT /api/tasks/{id} -> Updates task completed status
    @PutMapping("/{id}")
    public Map<String, Object> updateTask(@PathVariable Long id, @RequestBody Map<String, Object> updates) {
        for (Map<String, Object> t : tasks) {
            if (Objects.equals(t.get("id"), id)) {
                t.putAll(updates);
                return t;
            }
        }
        return updates;
    }
}`,

    userController: `// 3. User Controller for Profile & Team
// File: src/main/java/com/example/demo/controller/UserController.java

package com.example.demo.controller;

import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "http://localhost:5173")
public class UserController {

    // GET /api/users/{id} -> Fetch user profile
    @GetMapping("/{id}")
    public Map<String, Object> getUserById(@PathVariable Long id) {
        Map<String, Object> user = new HashMap<>();
        user.put("id", id);
        user.put("name", "Alex Morgan");
        user.put("email", "alex@nexus.io");
        user.put("role", "Lead Platform Architect");
        return user;
    }
}`,
    authController: `// 4. Auth Controller for Register & Login
// File: src/main/java/com/example/demo/controller/AuthController.java

package com.example.demo.controller;

import com.example.demo.entity.User;
import com.example.demo.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173")
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        if (userRepository.existsByEmail(email)) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email already exists"));
        }
        User user = new User(body.get("name"), email, body.get("password"), "Platform Member", "Engineering");
        userRepository.save(user);
        return ResponseEntity.ok(Map.of("message", "Account created successfully!"));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body) {
        Optional<User> u = userRepository.findByEmail(body.get("email"));
        if (u.isPresent() && u.get().getPassword().equals(body.get("password"))) {
            return ResponseEntity.ok(u.get());
        }
        return ResponseEntity.status(401).body(Map.of("message", "Invalid email or password"));
    }
}`,

    projectController: `// 5. Project Controller for Projects Page
// File: src/main/java/com/example/demo/controller/ProjectController.java

package com.example.demo.controller;

import com.example.demo.entity.Project;
import com.example.demo.repository.ProjectRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/projects")
@CrossOrigin(origins = "http://localhost:5173")
public class ProjectController {

    @Autowired
    private ProjectRepository projectRepository;

    @GetMapping
    public List<Project> getAll() {
        return projectRepository.findAll();
    }

    @PostMapping
    public Project create(@RequestBody Project project) {
        return projectRepository.save(project);
    }
}`
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card spring-guide-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="flex-align-gap">
            <div className="brand-badge-icon small">
              <IconSparkles size={16} />
            </div>
            <div>
              <h3>Spring Boot &lt;-&gt; React Connection Guide</h3>
              <p className="modal-sub">How to practice connecting your Spring Boot backend to this frontend</p>
            </div>
          </div>
          <button className="modal-close-btn" onClick={onClose}>
            <IconClose size={20} />
          </button>
        </div>

        <div className="spring-guide-body">
          {/* Status Breakdown Section */}
          <div className="status-overview-card">
            <h4>Files Status: Kaunsa Backend se Connect hai aur Kaunsa nahi?</h4>
            <div className="status-table-mini">
              <div className="status-row-item">
                <span className="dot-status connected"></span>
                <span className="file-name">Login.jsx &amp; Register.jsx</span>
                <span className="badge-connected">Backend Connected</span>
                <span className="desc">Calls Spring Boot <code>/api/auth/login</code> and <code>/api/auth/register</code> via <code>authService.js</code></span>
              </div>
              <div className="status-row-item">
                <span className="dot-status connected"></span>
                <span className="file-name">Dashboard.jsx (User Info)</span>
                <span className="badge-connected">Backend Connected</span>
                <span className="desc">Logged in user ka data (Name, ID, Email) backend session se ata hai</span>
              </div>
              <div className="status-row-item">
                <span className="dot-status ready"></span>
                <span className="file-name">Tasks / Projects / Team</span>
                <span className="badge-ready">Ready for Practice</span>
                <span className="desc"><code>taskService.js</code> ready hai! Jaise hi aap Spring Boot me <code>/api/tasks</code> banayenge, auto sync ho jayega</span>
              </div>
            </div>
          </div>

          {/* Code Tabs */}
          <div className="guide-tabs-bar">
            <button
              className={`guide-tab-btn ${activeCodeTab === "taskController" ? "active" : ""}`}
              onClick={() => setActiveCodeTab("taskController")}
            >
              1. TaskController.java
            </button>
            <button
              className={`guide-tab-btn ${activeCodeTab === "corsConfig" ? "active" : ""}`}
              onClick={() => setActiveCodeTab("corsConfig")}
            >
              2. CorsConfig.java (Avoid CORS Error)
            </button>
            <button
              className={`guide-tab-btn ${activeCodeTab === "userController" ? "active" : ""}`}
              onClick={() => setActiveCodeTab("userController")}
            >
              3. UserController.java
            </button>
            <button
              className={`guide-tab-btn ${activeCodeTab === "authController" ? "active" : ""}`}
              onClick={() => setActiveCodeTab("authController")}
            >
              4. AuthController.java
            </button>
            <button
              className={`guide-tab-btn ${activeCodeTab === "projectController" ? "active" : ""}`}
              onClick={() => setActiveCodeTab("projectController")}
            >
              5. ProjectController.java
            </button>
          </div>

          <div className="code-display-box">
            <div className="code-header">
              <span>{activeCodeTab}.java</span>
              <button
                className="copy-code-btn"
                onClick={() => copyCode(codeSnippets[activeCodeTab])}
              >
                {copied ? "Copied!" : "Copy Java Code"}
              </button>
            </div>
            <pre className="code-snippet">
              <code>{codeSnippets[activeCodeTab]}</code>
            </pre>
          </div>

          <div className="guide-note-box">
            <IconShield size={18} className="text-emerald" />
            <div>
              <strong>PostgreSQL & Spring Boot Tip:</strong>
              <p>
                Spring Boot me <code>application.properties</code> me PostgreSQL URL <code>jdbc:postgresql://localhost:5432/login_register_db</code> set hai aur <code>@CrossOrigin(origins = "http://localhost:5173")</code> configured hai taaki React bina CORS error ke connect ho sake!
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SpringBootGuideModal;
