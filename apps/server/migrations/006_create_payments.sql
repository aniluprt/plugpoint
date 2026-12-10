CREATE TABLE IF NOT EXISTS payments (

  id CHAR(36) NOT NULL,
  booking_id CHAR(36) NOT NULL,
  user_id CHAR(36) NOT NULL,
  gateway ENUM('ESEWA','KHALTI','FONEPAY','CONNECTIPS','IME_PAY','CASH') NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  status ENUM('PENDING','PAID','FAILED','REFUNDED') NOT NULL DEFAULT 'PENDING',
  gateway_ref VARCHAR(120) NULL,
  gateway_response JSON NULL,
  idempotency_key VARCHAR(64) NULL,
  paid_at TIMESTAMP NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_payments_idempotency (idempotency_key),
  KEY idx_payments_booking (booking_id),
  KEY idx_payments_user (user_id),
  KEY idx_payments_status (status),
  CONSTRAINT fk_payments_booking
    FOREIGN KEY (booking_id) REFERENCES bookings (id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_payments_user
    FOREIGN KEY (user_id) REFERENCES users (id)
    ON DELETE CASCADE ON UPDATE CASCADE
) 
ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
