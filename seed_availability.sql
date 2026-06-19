-- Seed doctor availability for all future dates (today to 1 year ahead)
-- Doctors: doctor_id 2 (user_id 4, rachitha), doctor_id 4 (user_id 9, siri), doctor_id 5 (user_id 6, prathiksha)
-- Note: doctor_id 5 in doctors table maps to user prathiksha (user_id 6)

DROP PROCEDURE IF EXISTS seed_doctor_availability;

DELIMITER $$

CREATE PROCEDURE seed_doctor_availability()
BEGIN
  DECLARE v_date DATE;
  DECLARE v_end DATE;
  DECLARE v_doctor_id INT;
  DECLARE v_idx INT;

  SET v_end = DATE_ADD(CURDATE(), INTERVAL 1 YEAR);

  SET v_idx = 1;
  WHILE v_idx <= 3 DO
    -- Map index to actual doctor_ids: 2, 4, 5
    CASE v_idx
      WHEN 1 THEN SET v_doctor_id = 2;
      WHEN 2 THEN SET v_doctor_id = 4;
      WHEN 3 THEN SET v_doctor_id = 5;
    END CASE;

    SET v_date = CURDATE();
    WHILE v_date <= v_end DO
      -- Only insert if no entry already exists for this doctor+date
      IF NOT EXISTS (
        SELECT 1 FROM calendar WHERE Doctor_id = v_doctor_id AND date = v_date
      ) THEN
        INSERT INTO calendar (Doctor_id, Status, date, start_time, end_time, Description, max_appointments)
        VALUES (v_doctor_id, 'available', v_date, '09:00:00', '17:00:00', 'Regular working hours', 50);
      END IF;

      SET v_date = DATE_ADD(v_date, INTERVAL 1 DAY);
    END WHILE;

    SET v_idx = v_idx + 1;
  END WHILE;
END$$

DELIMITER ;

CALL seed_doctor_availability();
DROP PROCEDURE IF EXISTS seed_doctor_availability;
