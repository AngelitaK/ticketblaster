USE ticketblaster;

INSERT INTO roles (name) VALUES
('ADMIN'),
('USER');

INSERT INTO users (provider_id, name, email, image_url)
VALUES
    ('', 'John Doe', 'john@example.com', 'https://example.com/john.jpg'),
    ('', 'Jane Smith', 'jane@example.com', 'https://example.com/jane.jpg'),
    ('', 'Alice Johnson', 'alice@example.com', 'https://example.com/alice.jpg'),
    ('', 'Bob Brown', 'bob@example.com', 'https://example.com/bob.jpg'),
    ('', 'Emma Wilson', 'emma@example.com', 'https://example.com/emma.jpg'),
    ('', 'Michael Davis', 'michael@example.com', 'https://example.com/michael.jpg'),
    ('', 'Sophia Lee', 'sophia@example.com', 'https://example.com/sophia.jpg'),
    ('', 'David Clark', 'david@example.com', 'https://example.com/david.jpg'),
    ('', 'Olivia Martinez', 'olivia@example.com', 'https://example.com/olivia.jpg'),
    ('', 'James Taylor', 'james@example.com', 'https://example.com/james.jpg');
    
INSERT INTO stripe_account (user_id, stripe_id) 
VALUES
    (1, 'acct_1OyAD9E9O8UMGA0s'),
    (2, 'acct_1OwhYzE48fSaRjF6');