USE ticketblaster;

INSERT INTO roles (name) VALUES
('ADMIN'),
('USER');

INSERT INTO users (provider_id, name, email, image_url)
VALUES
    ('prov123', 'John Doe', 'john@example.com', 'https://example.com/john.jpg'),
    ('prov456', 'Jane Smith', 'jane@example.com', 'https://example.com/jane.jpg'),
    ('prov789', 'Alice Johnson', 'alice@example.com', 'https://example.com/alice.jpg'),
    ('prov321', 'Bob Brown', 'bob@example.com', 'https://example.com/bob.jpg'),
    ('prov654', 'Emma Wilson', 'emma@example.com', 'https://example.com/emma.jpg'),
    ('prov987', 'Michael Davis', 'michael@example.com', 'https://example.com/michael.jpg'),
    ('prov135', 'Sophia Lee', 'sophia@example.com', 'https://example.com/sophia.jpg'),
    ('prov246', 'David Clark', 'david@example.com', 'https://example.com/david.jpg'),
    ('prov579', 'Olivia Martinez', 'olivia@example.com', 'https://example.com/olivia.jpg'),
    ('prov753', 'James Taylor', 'james@example.com', 'https://example.com/james.jpg');
    
INSERT INTO PaymentInfo (account_id, stripe_account_id, amount)
VALUES
    (1, "acct_1OwhYzE48fSaRjF6", 280.00),
    (2, "acct_1OwhYzE48fSaRjF6", 50.00),
    (3, "acct_1OyAD9E9O8UMGA0s", 100);
--     (4, 104, 120.00),
--     (5, 105, 85.75),
--     (6, 106, 55.50),
--     (7, 107, 90.25),
--     (8, 108, 70.00),
--     (9, 109, 40.25),
--     (10, 110, 95.75),
--     (11, 111, 110.50),
--     (12, 112, 65.25),
--     (13, 113, 75.00);