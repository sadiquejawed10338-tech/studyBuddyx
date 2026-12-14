-- Reference schema. Hibernate creates this automatically (spring.jpa.hibernate.ddl-auto=update).
CREATE TABLE users (
  id            BIGINT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(50)  NOT NULL,
  email         VARCHAR(120) NOT NULL UNIQUE,
  password_hash VARCHAR(100) NOT NULL,           -- BCrypt
  created_at    DATETIME(6)  NOT NULL
);

CREATE TABLE conversations (
  id         BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id    BIGINT       NOT NULL,
  title      VARCHAR(120) NOT NULL,
  created_at DATETIME(6)  NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE messages (
  id              BIGINT AUTO_INCREMENT PRIMARY KEY,
  conversation_id BIGINT      NOT NULL,
  role            VARCHAR(10) NOT NULL,          -- USER | MODEL
  content         TEXT        NOT NULL,
  created_at      DATETIME(6) NOT NULL,
  FOREIGN KEY (conversation_id) REFERENCES conversations(id),
  INDEX idx_messages_conversation (conversation_id)
);
