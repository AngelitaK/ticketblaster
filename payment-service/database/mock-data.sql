USE ticketblaster;

INSERT INTO roles (name) VALUES
('ADMIN'),
('USER');

INSERT INTO PaymentInfo (account_id, booking_id, amount)
VALUES
    (1, 101, 50.00),
    (2, 102, 75.50),
    (3, 103, 100.25),
    (4, 104, 120.00),
    (5, 105, 85.75),
    (6, 106, 55.50),
    (7, 107, 90.25),
    (8, 108, 70.00),
    (9, 109, 40.25),
    (10, 110, 95.75),
    (11, 111, 110.50),
    (12, 112, 65.25),
    (13, 113, 75.00);

INSERT INTO t_bookings (user_id, event_id, ticket_id, number_of_tickets, total_price, payment_status, booking_status, booking_date_time)
VALUES
    (1, 101, 201, 2, 40.00, 'Paid', 'Confirmed', '2024-01-15 08:30:00'),
    (2, 102, 202, 1, 25.50, 'Pending', 'Pending', '2024-01-16 10:45:00'),
    (3, 103, 203, 4, 75.00, 'Paid', 'Confirmed', '2024-01-17 12:00:00'),
    (4, 104, 204, 3, 60.75, 'Paid', 'Confirmed', '2024-01-18 14:15:00'),
    (5, 105, 205, 2, 45.00, 'Pending', 'Pending', '2024-01-19 16:30:00'),
    (6, 106, 206, 1, 30.25, 'Paid', 'Confirmed', '2024-01-20 18:45:00'),
    (7, 107, 207, 2, 55.00, 'Pending', 'Pending', '2024-01-21 20:00:00'),
    (8, 108, 208, 3, 70.50, 'Paid', 'Confirmed', '2024-01-22 22:15:00'),
    (9, 109, 209, 1, 35.75, 'Paid', 'Confirmed', '2024-01-23 09:30:00'),
    (10, 110, 210, 2, 50.00, 'Pending', 'Pending', '2024-01-24 11:45:00');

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
