-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Waktu pembuatan: 11 Nov 2026 pada 10.34
-- Versi server: 10.4.28-MariaDB
-- Versi PHP: 8.2.4

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `workflow_management`
--

-- --------------------------------------------------------

--
-- Struktur dari tabel `failed_jobs`
--

CREATE TABLE `failed_jobs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `uuid` varchar(255) NOT NULL,
  `connection` text NOT NULL,
  `queue` text NOT NULL,
  `payload` longtext NOT NULL,
  `exception` longtext NOT NULL,
  `failed_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `items`
--

CREATE TABLE `items` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `item_code` varchar(255) NOT NULL,
  `item_name` varchar(255) NOT NULL,
  `brand` varchar(255) DEFAULT NULL,
  `model` varchar(255) DEFAULT NULL,
  `serial_number` varchar(255) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `items`
--

INSERT INTO `items` (`id`, `item_code`, `item_name`, `brand`, `model`, `serial_number`, `description`, `created_at`, `updated_at`) VALUES
(20, 'ITM-MC-001', 'CNC Milling 3-Axis Spindle Head', 'Makino', 'V33i', 'SN-MK-99214', 'Mesin milling presisi tinggi, keluhan getaran abnormal di atas 4000 RPM.', '2026-11-09 22:00:10', '2026-11-09 22:00:10'),
(21, 'ITM-MC-002', 'Hydraulic Axial Piston Pump 200 Bar', 'Rexroth', 'A10VSO-71', 'SN-RX-44812', 'Tekanan hidrolik drop di bawah beban kerja berat, terdapat kebocoran seal primer.', '2026-11-09 22:00:10', '2026-11-09 22:00:10'),
(22, 'ITM-MC-003', 'Industrial Electric Motor 15kW Heavy Duty', 'Siemens', '1LE1002-1DB2', 'SN-SM-77319', 'Overheating dan suara dengung keras pada bearing sisi non-drive end.', '2026-11-09 22:00:10', '2026-11-09 22:00:10');

-- --------------------------------------------------------

--
-- Struktur dari tabel `jobs`
--

CREATE TABLE `jobs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `job_number` varchar(255) NOT NULL,
  `item_id` bigint(20) UNSIGNED NOT NULL,
  `created_by` bigint(20) UNSIGNED NOT NULL,
  `problem_description` text NOT NULL,
  `initial_condition` text DEFAULT NULL,
  `analysis` text DEFAULT NULL,
  `received_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `status` enum('received','analysis','treatment','qc','rework','completed') NOT NULL DEFAULT 'received',
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `jobs`
--

INSERT INTO `jobs` (`id`, `job_number`, `item_id`, `created_by`, `problem_description`, `initial_condition`, `analysis`, `received_at`, `status`, `created_at`, `updated_at`) VALUES
(18, 'JOB-2026-0001', 20, 97, 'Spindle getar pada kecepatan tinggi, hasil milling kasar.', 'Run-out spindle terukur 0.05mm, bearing terasa seret.', 'Perlu re-machining dudukan bearing dan balancing poros utama.', '2026-11-07 22:00:10', 'treatment', '2026-11-09 22:00:10', '2026-11-09 22:00:10'),
(19, 'JOB-2026-0002', 21, 97, 'Pompa hidrolik bocor dan tekanan tidak stabil.', 'Oli merembes di flange, seal kit aus total.', 'Ganti seal kit dan pengelasan retakan casing pompa.', '2026-11-05 22:00:10', 'qc', '2026-11-09 22:00:10', '2026-11-09 22:00:10'),
(20, 'JOB-2026-0003', 22, 97, 'Motor listrik 15kW terbakar lilitan fasa R.', 'Stator gosong, resistansi isolasi 0 MegaOhm.', 'Full rewinding stator dan penggantian bearing SKF.', '2026-11-02 22:00:10', 'completed', '2026-11-09 22:00:10', '2026-11-09 22:00:10');

-- --------------------------------------------------------

--
-- Struktur dari tabel `job_documents`
--

CREATE TABLE `job_documents` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `job_id` bigint(20) UNSIGNED NOT NULL,
  `treatment_log_id` bigint(20) UNSIGNED DEFAULT NULL,
  `qc_inspection_id` bigint(20) UNSIGNED DEFAULT NULL,
  `uploaded_by` bigint(20) UNSIGNED NOT NULL,
  `file_name` varchar(255) NOT NULL,
  `file_path` varchar(255) NOT NULL,
  `file_type` varchar(255) DEFAULT NULL,
  `file_size` bigint(20) UNSIGNED DEFAULT NULL,
  `description` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `job_events`
--

CREATE TABLE `job_events` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `job_id` bigint(20) UNSIGNED NOT NULL,
  `user_id` bigint(20) UNSIGNED DEFAULT NULL,
  `event_type` varchar(255) NOT NULL,
  `old_status` varchar(255) DEFAULT NULL,
  `new_status` varchar(255) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `job_events`
--

INSERT INTO `job_events` (`id`, `job_id`, `user_id`, `event_type`, `old_status`, `new_status`, `description`, `created_at`, `updated_at`) VALUES
(22, 18, 97, 'status_change', 'received', 'analysis', 'Job didaftarkan dan mulai dianalisis oleh Admin', '2026-11-07 22:00:10', '2026-11-09 22:00:10'),
(23, 18, 97, 'status_change', 'analysis', 'treatment', 'Rencana treatment disetujui, siap dikerjakan Worker', '2026-11-08 22:00:10', '2026-11-09 22:00:10'),
(24, 19, 98, 'status_change', 'treatment', 'qc', 'Seluruh treatment selesai, diteruskan ke Quality Control', '2026-11-08 22:00:10', '2026-11-09 22:00:10'),
(25, 20, 100, 'status_change', 'qc', 'completed', 'Inspeksi QC Sesuai. Pekerjaan dinyatakan selesai.', '2026-11-07 22:00:10', '2026-11-09 22:00:10');

-- --------------------------------------------------------

--
-- Struktur dari tabel `job_treatments`
--

CREATE TABLE `job_treatments` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `job_id` bigint(20) UNSIGNED NOT NULL,
  `treatment_id` bigint(20) UNSIGNED NOT NULL,
  `worker_id` bigint(20) UNSIGNED NOT NULL,
  `vendor_id` bigint(20) UNSIGNED DEFAULT NULL,
  `execution_type` varchar(20) NOT NULL DEFAULT 'internal',
  `sequence` int(11) NOT NULL DEFAULT 1,
  `started_at` timestamp NULL DEFAULT NULL,
  `completed_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `job_treatments`
--

INSERT INTO `job_treatments` (`id`, `job_id`, `treatment_id`, `worker_id`, `vendor_id`, `execution_type`, `sequence`, `started_at`, `completed_at`, `created_at`, `updated_at`) VALUES
(27, 18, 41, 98, NULL, 'internal', 1, '2026-11-09 17:00:10', NULL, '2026-11-09 22:00:10', '2026-11-09 22:00:10'),
(28, 18, 42, 99, NULL, 'internal', 2, NULL, NULL, '2026-11-09 22:00:10', '2026-11-09 22:00:10'),
(29, 18, 43, 99, 20, 'vendor', 3, NULL, NULL, '2026-11-09 22:00:10', '2026-11-09 22:00:10'),
(30, 19, 40, 98, NULL, 'internal', 1, '2026-11-06 22:00:10', '2026-11-07 22:00:10', '2026-11-09 22:00:10', '2026-11-09 22:00:10'),
(31, 20, 43, 99, NULL, 'internal', 1, '2026-11-03 22:00:10', '2026-11-06 22:00:10', '2026-11-09 22:00:10', '2026-11-09 22:00:10');

-- --------------------------------------------------------

--
-- Struktur dari tabel `job_treatment_reworks`
--

CREATE TABLE `job_treatment_reworks` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `job_treatment_id` bigint(20) UNSIGNED NOT NULL,
  `qc_inspection_id` bigint(20) UNSIGNED DEFAULT NULL,
  `worker_id` bigint(20) UNSIGNED DEFAULT NULL,
  `reason` text DEFAULT NULL,
  `status` enum('pending','in_progress','completed') NOT NULL DEFAULT 'pending',
  `started_at` timestamp NULL DEFAULT NULL,
  `completed_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `migrations`
--

CREATE TABLE `migrations` (
  `id` int(10) UNSIGNED NOT NULL,
  `migration` varchar(255) NOT NULL,
  `batch` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `migrations`
--

INSERT INTO `migrations` (`id`, `migration`, `batch`) VALUES
(1, '2014_10_12_000000_create_users_table', 1),
(2, '2014_10_12_100000_create_password_reset_tokens_table', 1),
(3, '2019_08_19_000000_create_failed_jobs_table', 1),
(4, '2019_12_14_000001_create_personal_access_tokens_table', 1),
(5, '2024_01_01_000001_create_items_table', 1),
(6, '2024_01_01_000002_create_treatments_table', 1),
(7, '2024_01_01_000003_create_vendors_table', 1),
(8, '2024_01_01_000004_create_jobs_table', 1),
(9, '2024_01_01_000005_create_job_treatments_table', 1),
(10, '2024_01_01_000006_create_qr_codes_table', 1),
(11, '2024_01_01_000007_create_treatment_logs_table', 1),
(12, '2024_01_01_000008_create_qc_inspections_table', 1),
(13, '2024_01_01_000009_create_job_events_table', 1),
(14, '2024_01_01_000010_create_job_documents_table', 1),
(15, '2026_11_09_000001_add_execution_type_and_pic_to_job_treatments', 1),
(16, '2026_11_10_000001_create_worker_treatment_skills_table', 1),
(17, '2026_11_10_000002_create_vendor_treatments_table', 1),
(18, '2026_11_10_000003_add_is_active_to_vendors_table', 1),
(19, '2026_11_10_000004_create_qc_inspection_failed_treatments_table', 1),
(20, '2026_11_10_000005_create_job_treatment_reworks_table', 1),
(21, '2026_11_10_000006_backfill_legacy_qc_failed_treatments', 1);

-- --------------------------------------------------------

--
-- Struktur dari tabel `password_reset_tokens`
--

CREATE TABLE `password_reset_tokens` (
  `email` varchar(255) NOT NULL,
  `token` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `personal_access_tokens`
--

CREATE TABLE `personal_access_tokens` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `tokenable_type` varchar(255) NOT NULL,
  `tokenable_id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `token` varchar(64) NOT NULL,
  `abilities` text DEFAULT NULL,
  `last_used_at` timestamp NULL DEFAULT NULL,
  `expires_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `personal_access_tokens`
--

INSERT INTO `personal_access_tokens` (`id`, `tokenable_type`, `tokenable_id`, `name`, `token`, `abilities`, `last_used_at`, `expires_at`, `created_at`, `updated_at`) VALUES
(3, 'App\\Models\\User', 97, 'auth-token', 'adc77ab35dd1a787bfc9b88609189488b173b8bc0de36d55905844507085e210', '[\"admin\"]', '2026-11-09 22:03:18', NULL, '2026-11-09 22:00:14', '2026-11-09 22:03:18'),
(5, 'App\\Models\\User', 97, 'auth-token', 'f4cbdd553076097d07d4a848915ee19b8fb383a55a2fe2050e69868dcab7b17d', '[\"admin\"]', '2026-11-11 00:34:48', NULL, '2026-11-10 19:04:24', '2026-11-11 00:34:48');

-- --------------------------------------------------------

--
-- Struktur dari tabel `qc_inspections`
--

CREATE TABLE `qc_inspections` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `job_id` bigint(20) UNSIGNED NOT NULL,
  `qc_id` bigint(20) UNSIGNED NOT NULL,
  `result` enum('sesuai','tidak_sesuai') DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `failed_job_treatment_id` bigint(20) UNSIGNED DEFAULT NULL,
  `inspected_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `qc_inspections`
--

INSERT INTO `qc_inspections` (`id`, `job_id`, `qc_id`, `result`, `notes`, `failed_job_treatment_id`, `inspected_at`, `created_at`, `updated_at`) VALUES
(5, 20, 100, 'sesuai', 'Inspeksi QC lolos: Megger test 500V > 100 MOhm, uji beban no-load arus seimbang dan temperatur stabil 42°C.', NULL, '2026-11-07 22:00:10', '2026-11-09 22:00:10', '2026-11-09 22:00:10');

-- --------------------------------------------------------

--
-- Struktur dari tabel `qc_inspection_failed_treatments`
--

CREATE TABLE `qc_inspection_failed_treatments` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `qc_inspection_id` bigint(20) UNSIGNED NOT NULL,
  `job_treatment_id` bigint(20) UNSIGNED NOT NULL,
  `failure_notes` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Struktur dari tabel `qr_codes`
--

CREATE TABLE `qr_codes` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `job_id` bigint(20) UNSIGNED NOT NULL,
  `token` varchar(255) NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `qr_codes`
--

INSERT INTO `qr_codes` (`id`, `job_id`, `token`, `created_at`, `updated_at`) VALUES
(4, 18, 'QR-JOB-2026-0001-c63444e3b24e', '2026-11-09 22:00:10', '2026-11-09 22:00:10'),
(5, 19, 'QR-JOB-2026-0002-305ea3d7a343', '2026-11-09 22:00:10', '2026-11-09 22:00:10'),
(6, 20, 'QR-JOB-2026-0003-fc3d7f11595a', '2026-11-09 22:00:10', '2026-11-09 22:00:10');

-- --------------------------------------------------------

--
-- Struktur dari tabel `treatments`
--

CREATE TABLE `treatments` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `treatment_name` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `estimated_duration` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `treatments`
--

INSERT INTO `treatments` (`id`, `treatment_name`, `description`, `estimated_duration`, `created_at`, `updated_at`) VALUES
(40, 'Welding & Rekonstruksi Fabrikasi', 'Pengelasan argon TIG dan rekonstruksi struktur metal dudukan', '180 menit', '2026-11-09 22:00:10', '2026-11-09 22:00:10'),
(41, 'Precision Machining & Grinding', 'Pembubutan presisi poros spindle toleransi mikron', '240 menit', '2026-11-09 22:00:10', '2026-11-09 22:00:10'),
(42, 'Dynamic Balancing Spindle Rotor', 'Uji getaran dinamis ISO 1940 dan penyeimbangan rotor', '120 menit', '2026-11-09 22:00:10', '2026-11-09 22:00:10'),
(43, 'Overhaul Kelistrikan & Rewinding', 'Penggulungan ulang stator kawat tembaga dan pernis isolasi oven', '300 menit', '2026-11-09 22:00:10', '2026-11-09 22:00:10'),
(44, 'NGECAT', 'NGECAT', '180 menit', '2026-11-09 22:02:20', '2026-11-09 22:02:20');

-- --------------------------------------------------------

--
-- Struktur dari tabel `treatment_logs`
--

CREATE TABLE `treatment_logs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `job_treatment_id` bigint(20) UNSIGNED NOT NULL,
  `worker_id` bigint(20) UNSIGNED NOT NULL,
  `action_type` enum('start','progress','finish','rework') NOT NULL,
  `activity_source` varchar(40) DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `treatment_logs`
--

INSERT INTO `treatment_logs` (`id`, `job_treatment_id`, `worker_id`, `action_type`, `activity_source`, `notes`, `created_at`, `updated_at`) VALUES
(31, 27, 98, 'start', 'internal', 'Pengerjaan pembubutan poros spindle dimulai.', '2026-11-09 17:00:10', '2026-11-09 22:00:10'),
(32, 29, 99, 'progress', 'vendor_coordination', 'Koordinasi awal jadwal pengerjaan dengan PT Precision Part Surabaya.', '2026-11-09 19:00:10', '2026-11-09 22:00:10'),
(33, 30, 98, 'finish', 'internal', 'Pengelasan retakan casing selesai, uji tekan hidrostatik awal lolos.', '2026-11-07 22:00:10', '2026-11-09 22:00:10');

-- --------------------------------------------------------

--
-- Struktur dari tabel `users`
--

CREATE TABLE `users` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password` varchar(255) NOT NULL,
  `phone` varchar(255) DEFAULT NULL,
  `role` enum('admin','worker','qc') NOT NULL DEFAULT 'worker',
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `remember_token` varchar(100) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `password`, `phone`, `role`, `is_active`, `remember_token`, `created_at`, `updated_at`) VALUES
(97, 'Admin Utama', 'admin@elmech.co.id', '$2y$12$D5A6RoveTYvn3EX.DLhg3eEL1PtYBfjq0JDZoONUcg/dUBNontPuu', '081122334455', 'admin', 1, NULL, '2026-11-09 22:00:09', '2026-11-09 22:00:09'),
(98, 'Budi Santoso', 'budi.worker@elmech.co.id', '$2y$12$9MSguPlaCMz37ZShA6CSYOpAnNZMUHd.4BJDS2gclZCu4HbxrHQRq', '081234567891', 'worker', 1, NULL, '2026-11-09 22:00:09', '2026-11-09 22:00:09'),
(99, 'Agus Setiawan', 'agus.worker@elmech.co.id', '$2y$12$FdW15I8.QYgi.dxklOiJhuQWqg1xiVghSGl9UL4sLn6nsqTtrb4yi', '081234567892', 'worker', 1, NULL, '2026-11-09 22:00:10', '2026-11-09 22:00:10'),
(100, 'Siti Nurhaliza', 'siti.qc@elmech.co.id', '$2y$12$yc41l.5qxqS3JKfBFToveuJk351Hs5GJ85DK.rG504dzptXfixKtu', '081398765432', 'qc', 1, NULL, '2026-11-09 22:00:10', '2026-11-09 22:00:10');

-- --------------------------------------------------------

--
-- Struktur dari tabel `vendors`
--

CREATE TABLE `vendors` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `vendor_name` varchar(255) NOT NULL,
  `contact_person` varchar(255) DEFAULT NULL,
  `phone` varchar(255) DEFAULT NULL,
  `email` varchar(255) DEFAULT NULL,
  `address` text DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `vendors`
--

INSERT INTO `vendors` (`id`, `vendor_name`, `contact_person`, `phone`, `email`, `address`, `is_active`, `created_at`, `updated_at`) VALUES
(20, 'PT Precision Part Surabaya', 'Bpk. Hendro', '081234567890', 'hendro@precisionpart.co.id', 'Jl. Rungkut Industri No. 12, Surabaya', 1, '2026-11-09 22:00:10', '2026-11-09 22:00:10'),
(21, 'Bengkel Bubut Makmur Jaya', 'Ibu Lilik', '082198765432', 'lilik@makmurjaya.com', 'Kawasan Industri Gresik Kav. 4', 1, '2026-11-09 22:00:10', '2026-11-09 22:00:10'),
(22, 'SMK TELKOM SIDOARJO', 'Muhammad Rizqullah', '085706183132', 'zhafifriz05@gmail.com', 'RT 02 RW 01 Wates, Tanggulangin, Sidoarjo', 1, '2026-11-09 22:03:06', '2026-11-09 22:03:06');

-- --------------------------------------------------------

--
-- Struktur dari tabel `vendor_treatments`
--

CREATE TABLE `vendor_treatments` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `vendor_id` bigint(20) UNSIGNED NOT NULL,
  `treatment_id` bigint(20) UNSIGNED NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `vendor_treatments`
--

INSERT INTO `vendor_treatments` (`id`, `vendor_id`, `treatment_id`, `created_at`, `updated_at`) VALUES
(39, 22, 44, '2026-11-09 22:03:06', '2026-11-09 22:03:06');

-- --------------------------------------------------------

--
-- Struktur dari tabel `worker_treatment_skills`
--

CREATE TABLE `worker_treatment_skills` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `worker_id` bigint(20) UNSIGNED NOT NULL,
  `treatment_id` bigint(20) UNSIGNED NOT NULL,
  `created_at` timestamp NULL DEFAULT NULL,
  `updated_at` timestamp NULL DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data untuk tabel `worker_treatment_skills`
--

INSERT INTO `worker_treatment_skills` (`id`, `worker_id`, `treatment_id`, `created_at`, `updated_at`) VALUES
(115, 99, 40, '2026-11-09 22:00:42', '2026-11-09 22:00:42'),
(116, 99, 41, '2026-11-09 22:00:42', '2026-11-09 22:00:42'),
(117, 98, 42, '2026-11-09 22:00:54', '2026-11-09 22:00:54'),
(118, 98, 43, '2026-11-09 22:00:54', '2026-11-09 22:00:54');

--
-- Indexes for dumped tables
--

--
-- Indeks untuk tabel `failed_jobs`
--
ALTER TABLE `failed_jobs`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `failed_jobs_uuid_unique` (`uuid`);

--
-- Indeks untuk tabel `items`
--
ALTER TABLE `items`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `items_item_code_unique` (`item_code`);

--
-- Indeks untuk tabel `jobs`
--
ALTER TABLE `jobs`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `jobs_job_number_unique` (`job_number`),
  ADD KEY `jobs_item_id_foreign` (`item_id`),
  ADD KEY `jobs_created_by_foreign` (`created_by`);

--
-- Indeks untuk tabel `job_documents`
--
ALTER TABLE `job_documents`
  ADD PRIMARY KEY (`id`),
  ADD KEY `job_documents_job_id_foreign` (`job_id`),
  ADD KEY `job_documents_treatment_log_id_foreign` (`treatment_log_id`),
  ADD KEY `job_documents_qc_inspection_id_foreign` (`qc_inspection_id`),
  ADD KEY `job_documents_uploaded_by_foreign` (`uploaded_by`);

--
-- Indeks untuk tabel `job_events`
--
ALTER TABLE `job_events`
  ADD PRIMARY KEY (`id`),
  ADD KEY `job_events_job_id_foreign` (`job_id`),
  ADD KEY `job_events_user_id_foreign` (`user_id`);

--
-- Indeks untuk tabel `job_treatments`
--
ALTER TABLE `job_treatments`
  ADD PRIMARY KEY (`id`),
  ADD KEY `job_treatments_job_id_foreign` (`job_id`),
  ADD KEY `job_treatments_treatment_id_foreign` (`treatment_id`),
  ADD KEY `job_treatments_vendor_id_foreign` (`vendor_id`),
  ADD KEY `job_treatments_worker_id_foreign` (`worker_id`);

--
-- Indeks untuk tabel `job_treatment_reworks`
--
ALTER TABLE `job_treatment_reworks`
  ADD PRIMARY KEY (`id`),
  ADD KEY `job_treatment_reworks_worker_id_foreign` (`worker_id`),
  ADD KEY `job_treatment_reworks_job_treatment_id_status_index` (`job_treatment_id`,`status`),
  ADD KEY `job_treatment_reworks_qc_inspection_id_index` (`qc_inspection_id`);

--
-- Indeks untuk tabel `migrations`
--
ALTER TABLE `migrations`
  ADD PRIMARY KEY (`id`);

--
-- Indeks untuk tabel `password_reset_tokens`
--
ALTER TABLE `password_reset_tokens`
  ADD PRIMARY KEY (`email`);

--
-- Indeks untuk tabel `personal_access_tokens`
--
ALTER TABLE `personal_access_tokens`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `personal_access_tokens_token_unique` (`token`),
  ADD KEY `personal_access_tokens_tokenable_type_tokenable_id_index` (`tokenable_type`,`tokenable_id`);

--
-- Indeks untuk tabel `qc_inspections`
--
ALTER TABLE `qc_inspections`
  ADD PRIMARY KEY (`id`),
  ADD KEY `qc_inspections_job_id_foreign` (`job_id`),
  ADD KEY `qc_inspections_qc_id_foreign` (`qc_id`),
  ADD KEY `qc_inspections_failed_job_treatment_id_foreign` (`failed_job_treatment_id`);

--
-- Indeks untuk tabel `qc_inspection_failed_treatments`
--
ALTER TABLE `qc_inspection_failed_treatments`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `qc_failed_treatment_unique` (`qc_inspection_id`,`job_treatment_id`),
  ADD KEY `qc_inspection_failed_treatments_job_treatment_id_index` (`job_treatment_id`);

--
-- Indeks untuk tabel `qr_codes`
--
ALTER TABLE `qr_codes`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `qr_codes_job_id_unique` (`job_id`),
  ADD UNIQUE KEY `qr_codes_token_unique` (`token`);

--
-- Indeks untuk tabel `treatments`
--
ALTER TABLE `treatments`
  ADD PRIMARY KEY (`id`);

--
-- Indeks untuk tabel `treatment_logs`
--
ALTER TABLE `treatment_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `treatment_logs_job_treatment_id_foreign` (`job_treatment_id`),
  ADD KEY `treatment_logs_worker_id_foreign` (`worker_id`);

--
-- Indeks untuk tabel `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `users_email_unique` (`email`);

--
-- Indeks untuk tabel `vendors`
--
ALTER TABLE `vendors`
  ADD PRIMARY KEY (`id`);

--
-- Indeks untuk tabel `vendor_treatments`
--
ALTER TABLE `vendor_treatments`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `vendor_treatment_unique` (`vendor_id`,`treatment_id`),
  ADD KEY `vendor_treatments_treatment_id_index` (`treatment_id`);

--
-- Indeks untuk tabel `worker_treatment_skills`
--
ALTER TABLE `worker_treatment_skills`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `worker_treatment_unique` (`worker_id`,`treatment_id`),
  ADD KEY `worker_treatment_skills_treatment_id_index` (`treatment_id`);

--
-- AUTO_INCREMENT untuk tabel yang dibuang
--

--
-- AUTO_INCREMENT untuk tabel `failed_jobs`
--
ALTER TABLE `failed_jobs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT untuk tabel `items`
--
ALTER TABLE `items`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=23;

--
-- AUTO_INCREMENT untuk tabel `jobs`
--
ALTER TABLE `jobs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;

--
-- AUTO_INCREMENT untuk tabel `job_documents`
--
ALTER TABLE `job_documents`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT untuk tabel `job_events`
--
ALTER TABLE `job_events`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=26;

--
-- AUTO_INCREMENT untuk tabel `job_treatments`
--
ALTER TABLE `job_treatments`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=32;

--
-- AUTO_INCREMENT untuk tabel `job_treatment_reworks`
--
ALTER TABLE `job_treatment_reworks`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT untuk tabel `migrations`
--
ALTER TABLE `migrations`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=22;

--
-- AUTO_INCREMENT untuk tabel `personal_access_tokens`
--
ALTER TABLE `personal_access_tokens`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT untuk tabel `qc_inspections`
--
ALTER TABLE `qc_inspections`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT untuk tabel `qc_inspection_failed_treatments`
--
ALTER TABLE `qc_inspection_failed_treatments`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT untuk tabel `qr_codes`
--
ALTER TABLE `qr_codes`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT untuk tabel `treatments`
--
ALTER TABLE `treatments`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=45;

--
-- AUTO_INCREMENT untuk tabel `treatment_logs`
--
ALTER TABLE `treatment_logs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=34;

--
-- AUTO_INCREMENT untuk tabel `users`
--
ALTER TABLE `users`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=101;

--
-- AUTO_INCREMENT untuk tabel `vendors`
--
ALTER TABLE `vendors`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=23;

--
-- AUTO_INCREMENT untuk tabel `vendor_treatments`
--
ALTER TABLE `vendor_treatments`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=40;

--
-- AUTO_INCREMENT untuk tabel `worker_treatment_skills`
--
ALTER TABLE `worker_treatment_skills`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=119;

--
-- Ketidakleluasaan untuk tabel pelimpahan (Dumped Tables)
--

--
-- Ketidakleluasaan untuk tabel `jobs`
--
ALTER TABLE `jobs`
  ADD CONSTRAINT `jobs_created_by_foreign` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `jobs_item_id_foreign` FOREIGN KEY (`item_id`) REFERENCES `items` (`id`) ON DELETE CASCADE;

--
-- Ketidakleluasaan untuk tabel `job_documents`
--
ALTER TABLE `job_documents`
  ADD CONSTRAINT `job_documents_job_id_foreign` FOREIGN KEY (`job_id`) REFERENCES `jobs` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `job_documents_qc_inspection_id_foreign` FOREIGN KEY (`qc_inspection_id`) REFERENCES `qc_inspections` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `job_documents_treatment_log_id_foreign` FOREIGN KEY (`treatment_log_id`) REFERENCES `treatment_logs` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `job_documents_uploaded_by_foreign` FOREIGN KEY (`uploaded_by`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Ketidakleluasaan untuk tabel `job_events`
--
ALTER TABLE `job_events`
  ADD CONSTRAINT `job_events_job_id_foreign` FOREIGN KEY (`job_id`) REFERENCES `jobs` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `job_events_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Ketidakleluasaan untuk tabel `job_treatments`
--
ALTER TABLE `job_treatments`
  ADD CONSTRAINT `job_treatments_job_id_foreign` FOREIGN KEY (`job_id`) REFERENCES `jobs` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `job_treatments_treatment_id_foreign` FOREIGN KEY (`treatment_id`) REFERENCES `treatments` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `job_treatments_vendor_id_foreign` FOREIGN KEY (`vendor_id`) REFERENCES `vendors` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `job_treatments_worker_id_foreign` FOREIGN KEY (`worker_id`) REFERENCES `users` (`id`);

--
-- Ketidakleluasaan untuk tabel `job_treatment_reworks`
--
ALTER TABLE `job_treatment_reworks`
  ADD CONSTRAINT `job_treatment_reworks_job_treatment_id_foreign` FOREIGN KEY (`job_treatment_id`) REFERENCES `job_treatments` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `job_treatment_reworks_qc_inspection_id_foreign` FOREIGN KEY (`qc_inspection_id`) REFERENCES `qc_inspections` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `job_treatment_reworks_worker_id_foreign` FOREIGN KEY (`worker_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Ketidakleluasaan untuk tabel `qc_inspections`
--
ALTER TABLE `qc_inspections`
  ADD CONSTRAINT `qc_inspections_failed_job_treatment_id_foreign` FOREIGN KEY (`failed_job_treatment_id`) REFERENCES `job_treatments` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `qc_inspections_job_id_foreign` FOREIGN KEY (`job_id`) REFERENCES `jobs` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `qc_inspections_qc_id_foreign` FOREIGN KEY (`qc_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Ketidakleluasaan untuk tabel `qc_inspection_failed_treatments`
--
ALTER TABLE `qc_inspection_failed_treatments`
  ADD CONSTRAINT `qc_inspection_failed_treatments_job_treatment_id_foreign` FOREIGN KEY (`job_treatment_id`) REFERENCES `job_treatments` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `qc_inspection_failed_treatments_qc_inspection_id_foreign` FOREIGN KEY (`qc_inspection_id`) REFERENCES `qc_inspections` (`id`) ON DELETE CASCADE;

--
-- Ketidakleluasaan untuk tabel `qr_codes`
--
ALTER TABLE `qr_codes`
  ADD CONSTRAINT `qr_codes_job_id_foreign` FOREIGN KEY (`job_id`) REFERENCES `jobs` (`id`) ON DELETE CASCADE;

--
-- Ketidakleluasaan untuk tabel `treatment_logs`
--
ALTER TABLE `treatment_logs`
  ADD CONSTRAINT `treatment_logs_job_treatment_id_foreign` FOREIGN KEY (`job_treatment_id`) REFERENCES `job_treatments` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `treatment_logs_worker_id_foreign` FOREIGN KEY (`worker_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Ketidakleluasaan untuk tabel `vendor_treatments`
--
ALTER TABLE `vendor_treatments`
  ADD CONSTRAINT `vendor_treatments_treatment_id_foreign` FOREIGN KEY (`treatment_id`) REFERENCES `treatments` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `vendor_treatments_vendor_id_foreign` FOREIGN KEY (`vendor_id`) REFERENCES `vendors` (`id`) ON DELETE CASCADE;

--
-- Ketidakleluasaan untuk tabel `worker_treatment_skills`
--
ALTER TABLE `worker_treatment_skills`
  ADD CONSTRAINT `worker_treatment_skills_treatment_id_foreign` FOREIGN KEY (`treatment_id`) REFERENCES `treatments` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `worker_treatment_skills_worker_id_foreign` FOREIGN KEY (`worker_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
