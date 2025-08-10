CREATE TABLE queries (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    message TEXT NOT NULL,
    createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    `read` BOOLEAN NOT NULL DEFAULT FALSE,
    status ENUM('new', 'replied') NOT NULL DEFAULT 'new'
);

select * from queries;

 SET SQL_SAFE_UPDATES = 0;


delete from queries;
