<?php
/*
Plugin Name: Quick Answer Block for Classic Editor
Description: Блок "Быстрый ответ" для SEO. Оптимизирован под 350 знаков.
Version: 2.0
Author: Али Профи
Author URI: https://aliprofi.ru
*/

if ( ! defined( 'ABSPATH' ) ) exit;

// 1. Регистрация кнопки
add_action( 'admin_init', 'qa_profi_setup' );
function qa_profi_setup() {
    if ( get_user_option( 'rich_editing' ) !== 'true' ) return;
    add_filter( 'mce_external_plugins', 'qa_profi_add_plugin' );
    add_filter( 'mce_buttons', 'qa_profi_register_button' );
}

function qa_profi_add_plugin( $plugin_array ) {
    $plugin_array['qa_profi_button'] = plugins_url( 'qa-script.js', __FILE__ );
    return $plugin_array;
}

function qa_profi_register_button( $buttons ) {
    $buttons[] = 'qa_profi_button';
    return $buttons;
}

// 2. Общие стили (и для сайта, и для редактора)
function qa_profi_get_styles() {
    return '
        .qa-container {
            background: linear-gradient(135deg, #FFF9F8 0%, #FFF6F4 100%) !important;
            border: 1px solid #f8dcd6 !important;
            border-left: 5px solid #E52E04 !important;
            border-radius: 12px !important;
            padding: 4px 3px 10px 28px !important;
            margin: 1px 15px 1px 1px !important;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif !important;
            box-shadow: 0 3px 10px rgba(229, 46, 4, 0.08) !important;
            position: relative !important;
        }
        .qa-label {
            display: inline-flex !important;
            align-items: center !important;
            gap: 7px !important;
            background: #E52E04 !important;
            color: #fff !important;
            padding: 3px 5px !important;
            font-size: 11px !important;
            text-transform: uppercase !important;
            font-weight: 700 !important;
            border-radius: 5px !important;
            line-height: 1 !important;
            letter-spacing: 0.8px !important;
            box-shadow: 0 2px 6px rgba(229, 46, 4, 0.25) !important;
        }
        .qa-label::before {
            content: "❤️" !important;
            font-size: 15px !important;
            filter: drop-shadow(0 1px 2px rgba(0,0,0,0.1)) !important;
        }
        .qa-container h2 {
            margin: 0 0 16px 0 !important;
            color: #1a1a1a !important;
            font-size: 18px !important;
            font-weight: 700 !important;
            border: none !important;
            padding: 0 !important;
            line-height: 1.35 !important;
            letter-spacing: -0.3px !important;
        }
        .qa-container ol {
            margin: 0 !important;
            padding: 0 !important;
            list-style: none !important;
            counter-reset: qa-counter !important;
        }
        .qa-container ol li {
            position: relative !important;
            padding: 2px 6px 2px 56px !important;
            margin: 0 0 10px 0 !important;
            background: rgba(255, 255, 255, 0.7) !important;
            border-radius: 8px !important;
            font-size: 16px !important;
            line-height: 1.6 !important;
            color: #333 !important;
            counter-increment: qa-counter !important;
            transition: all 0.2s ease !important;
        }
        .qa-container ol li:last-child {
            margin-bottom: 0 !important;
        }
        .qa-container ol li:hover {
            background: rgba(255, 255, 255, 0.9) !important;
            transform: translateX(2px) !important;
        }
        .qa-container ol li::before {
            content: counter(qa-counter) !important;
            position: absolute !important;
            left: 16px !important;
            top: 50% !important;
            transform: translateY(-50%) !important;
            background: linear-gradient(135deg, #FF6B47, #E52E04) !important;
            color: #fff !important;
            width: 28px !important;
            height: 28px !important;
            border-radius: 6px !important;
            display: flex !important;
            align-items: center !important;
            justify-content: center !important;
            font-weight: 700 !important;
            font-size: 14px !important;
            box-shadow: 0 2px 6px rgba(229, 46, 4, 0.25) !important;
        }
        .qa-container p {
            margin: 0 0 12px 0 !important;
            color: #333 !important;
            font-size: 16px !important;
            line-height: 1.65 !important;
        }
        .qa-container p:last-child {
            margin-bottom: 0 !important;
        }
        .qa-container ul {
            margin: 10px 0 10px 20px !important;
            padding: 0 !important;
            color: #333 !important;
        }
        .qa-container ul li {
            margin: 8px 0 !important;
            font-size: 16px !important;
            line-height: 1.6 !important;
            padding: 0 !important;
            background: none !important;
        }
        .qa-container a {
            color: #E52E04 !important;
            text-decoration: none !important;
            font-weight: 600 !important;
            border-bottom: 1px solid rgba(229, 46, 4, 0.3) !important;
            transition: all 0.2s ease !important;
        }
        .qa-container a:hover {
            color: #c42603 !important;
            border-bottom-color: #c42603 !important;
        }
        .qa-container strong,
        .qa-container b {
            font-weight: 700 !important;
        }
    ';
}

// Применяем стили на сайте
add_action( 'wp_head', function() {
    echo '<style>' . qa_profi_get_styles() . '</style>';
});

// Применяем стили внутри редактора TinyMCE
add_filter( 'mce_css', function( $mce_css ) {
    $style = str_replace( array("\n", "\r"), '', qa_profi_get_styles() );
    $custom_css_url = 'data:text/css;base64,' . base64_encode( $style );
    if ( ! empty( $mce_css ) ) $mce_css .= ',';
    $mce_css .= $custom_css_url;
    return $mce_css;
});

// Иконка в админке (сердечко)
add_action( 'admin_head', function() {
    echo '<style>
        i.mce-i-qa-profi-icon:before { 
            content: "❤️" !important;
            font-family: Arial, sans-serif !important;
            font-size: 16px !important;
            font-style: normal !important;
            line-height: 1 !important;
            display: inline-block !important;
        }
        button[aria-label*="Быстрый ответ"] {
            background: #fff !important;
        }
    </style>';
});

// Добавляем Schema.org разметку для быстрого ответа
add_filter('the_content', 'qa_profi_add_schema');
function qa_profi_add_schema($content) {
    if (is_singular() && preg_match('/<div class="qa-container">.*?<h2>(.*?)<\/h2>.*?<p>(.*?)<\/p>/s', $content, $matches)) {
        $question = strip_tags($matches[1]);
        $answer = strip_tags($matches[2]);
        
        $schema = '
        <script type="application/ld+json">
        {
            "@context": "https://schema.org",
            "@type": "Question",
            "name": "' . esc_js($question) . '",
            "acceptedAnswer": {
                "@type": "Answer",
                "text": "' . esc_js($answer) . '"
            }
        }
        </script>';
        
        $content = $schema . $content;
    }
    return $content;
}