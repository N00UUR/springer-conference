
CREATE DATABASE IF NOT EXISTS dicicdi_conference
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE dicicdi_conference;

CREATE TABLE CONFERENCE (
    conference_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    location VARCHAR(255) NOT NULL,
    year INT NOT NULL,
    cmt_submission_link VARCHAR(500) NULL
);




CREATE TABLE PARTICIPANT (
    participant_id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    university VARCHAR(255),
    country VARCHAR(100) NOT NULL,
    nationality VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


CREATE TABLE PAPER (
    paper_id INT AUTO_INCREMENT PRIMARY KEY,
    cmt_paper_id VARCHAR(100) NOT NULL UNIQUE,
    paper_title VARCHAR(500) NOT NULL,
    scientific_track_name VARCHAR(255),
    acceptance_status ENUM(
        'NOT_VERIFIED',
        'ACCEPTED',
        'REJECTED'
    ) NOT NULL DEFAULT 'NOT_VERIFIED',
    verified_at TIMESTAMP NULL
);

CREATE TABLE PAPER_AUTHOR (
    paper_id INT NOT NULL,
    participant_id INT NOT NULL,

    PRIMARY KEY (paper_id, participant_id),

    FOREIGN KEY (paper_id)
        REFERENCES PAPER(paper_id),

    FOREIGN KEY (participant_id)
        REFERENCES PARTICIPANT(participant_id)
);


CREATE TABLE FEE_TYPE (
    fee_code VARCHAR(30) PRIMARY KEY,
    fee_name VARCHAR(100) NOT NULL,
    applies_to ENUM('PAPER', 'ATTENDEE') NOT NULL
);

INSERT INTO FEE_TYPE (fee_code, fee_name, applies_to)
VALUES
    ('PUBLICATION', 'Publication Fee', 'PAPER'),
    ('PARTICIPATION', 'Participation Fee', 'ATTENDEE');



CREATE TABLE FEE_RATE (
    rate_id INT AUTO_INCREMENT PRIMARY KEY,
    fee_code VARCHAR(30) NOT NULL,
    participant_group ENUM(
        'EGYPTIAN',
        'INTERNATIONAL'
    ) NOT NULL,
    currency_code CHAR(3) NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    valid_from DATE NOT NULL,
    valid_to DATE NULL,

    CONSTRAINT fk_fee_rate_type
        FOREIGN KEY (fee_code)
        REFERENCES FEE_TYPE(fee_code),

    CONSTRAINT uq_fee_rate
        UNIQUE (
            fee_code,
            participant_group,
            currency_code,
            valid_from
        ),

    CONSTRAINT chk_fee_amount
        CHECK (amount>0),

    CONSTRAINT chk_fee_currency
        CHECK (
            (participant_group ='EGYPTIAN'
                AND currency_code='EGP')
            OR
            (participant_group ='INTERNATIONAL'
                AND currency_code='USD')
        ),

    CONSTRAINT chk_fee_dates
        CHECK (valid_to IS NULL OR valid_to>=valid_from),

    CONSTRAINT uq_rate_fee
        UNIQUE (rate_id, fee_code)
);



INSERT INTO FEE_RATE (
    fee_code,
    participant_group,
    currency_code,
    amount,
    valid_from
)
VALUES
    ('PUBLICATION', 'EGYPTIAN', 'EGP', 3000, '2026-01-01'),
    ('PUBLICATION', 'INTERNATIONAL', 'USD', 100, '2026-01-01'),
    ('PARTICIPATION', 'EGYPTIAN', 'EGP', 2000, '2026-01-01'),
    ('PARTICIPATION', 'INTERNATIONAL', 'USD', 100, '2026-01-01');


CREATE TABLE REGISTRATION (
    registration_id INT AUTO_INCREMENT PRIMARY KEY,
    participant_id INT NOT NULL,

    participant_group ENUM(
        'EGYPTIAN',
        'INTERNATIONAL'
    ) NOT NULL,

    currency_code CHAR(3) NOT NULL,

    total_amount DECIMAL(10, 2) NOT NULL DEFAULT 0,

    registration_status ENUM(
        'PENDING',
        'PARTIALLY_PAID',
        'PAID',
        'UNDER_REVIEW',
        'OVERPAID',
        'CANCELLED'
    ) NOT NULL DEFAULT 'PENDING',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_registration_participant
        FOREIGN KEY (participant_id)
        REFERENCES PARTICIPANT(participant_id),

        CONSTRAINT uq_registration_participant
    UNIQUE (participant_id),

    CONSTRAINT chk_registration_currency
        CHECK (
            (participant_group='EGYPTIAN'
                AND currency_code='EGP')
            OR
            (participant_group='INTERNATIONAL'
                AND currency_code='USD')
        ),

    CONSTRAINT chk_registration_total
        CHECK (total_amount >= 0)
);



CREATE TABLE REGISTRATION_ITEM (
    item_id INT AUTO_INCREMENT PRIMARY KEY,

    registration_id INT NOT NULL,
    rate_id INT NOT NULL,
    fee_code VARCHAR(30) NOT NULL,
    paper_id INT NULL,

    unit_amount DECIMAL(10, 2) NOT NULL,
    currency_code CHAR(3) NOT NULL,

    quantity INT NOT NULL DEFAULT 1,

    line_total DECIMAL(10, 2)
        GENERATED ALWAYS AS (unit_amount*quantity) STORED,

    CONSTRAINT fk_item_registration
        FOREIGN KEY (registration_id)
        REFERENCES REGISTRATION(registration_id),

    CONSTRAINT fk_item_fee_rate
        FOREIGN KEY (rate_id,fee_code)
        REFERENCES FEE_RATE(rate_id, fee_code),

    CONSTRAINT fk_item_paper
        FOREIGN KEY (paper_id)
        REFERENCES PAPER(paper_id),

    CONSTRAINT uq_paper_publication
        UNIQUE (paper_id),

    CONSTRAINT chk_item_amount
        CHECK (unit_amount >0),

    CONSTRAINT chk_item_quantity
        CHECK (quantity >0),

    CONSTRAINT chk_item_paper
        CHECK (
            (fee_code ='PUBLICATION' AND paper_id IS NOT NULL)
            OR
            (fee_code ='PARTICIPATION' AND paper_id IS NULL)
        ),

    CONSTRAINT uq_registration_fee
        UNIQUE (registration_id,fee_code, paper_id)
);



CREATE TABLE PAYMENT (
    payment_id INT AUTO_INCREMENT PRIMARY KEY,

    registration_id INT NOT NULL,

    payment_method ENUM(
        'FAWRY',
        'VODAFONE_CASH',
        'CARD'
    ) NOT NULL,

    payment_status ENUM(
        'PENDING',
        'SUCCESSFUL',
        'FAILED',
        'EXPIRED',
        'UNDER_REVIEW',
        'CANCELLED'
    ) NOT NULL DEFAULT 'PENDING',

    requested_amount DECIMAL(10, 2) NOT NULL,
    received_amount DECIMAL(10,2) NOT NULL DEFAULT 0,

    currency_code CHAR(3) NOT NULL,

    reference_code VARCHAR(150),
    gateway_transaction_id VARCHAR(255) UNIQUE,

    wallet_phone VARCHAR(30),

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    paid_at TIMESTAMP NULL,
    expires_at TIMESTAMP NULL,

    CONSTRAINT fk_payment_registration
        FOREIGN KEY (registration_id)
        REFERENCES REGISTRATION(registration_id),

    CONSTRAINT chk_payment_amounts
        CHECK (
            requested_amount >0
            AND received_amount >=0
        )
);



CREATE TABLE REFUND (
    refund_id INT AUTO_INCREMENT PRIMARY KEY,

    payment_id INT NOT NULL,

    refund_amount DECIMAL(10,2) NOT NULL,

    refund_status ENUM(
        'REQUESTED',
        'UNDER_REVIEW',
        'APPROVED',
        'REJECTED',
        'PROCESSED'
    ) NOT NULL DEFAULT 'REQUESTED',

    refund_wallet_phone VARCHAR(30),

    requested_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    processed_at TIMESTAMP NULL,

    CONSTRAINT fk_refund_payment
        FOREIGN KEY (payment_id)
        REFERENCES PAYMENT(payment_id),

    CONSTRAINT chk_refund_amount
        CHECK (refund_amount> 0)
);
