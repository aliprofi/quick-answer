(function() {
    tinymce.PluginManager.add('qa_profi_button', function(editor, url) {
        
        // Добавляем кнопку в панель инструментов
        editor.addButton('qa_profi_button', {
            title: 'Быстрый ответ (от Али Профи)',
            icon: 'qa-profi-icon',
            onclick: function() {
                openQADialog();
            }
        });
        
        // Функция открытия диалога с визуальным редактором
        function openQADialog() {
            editor.windowManager.open({
                title: 'Создать блок "Быстрый ответ"',
                width: 600,
                height: 500,
                body: [
                    {
                        type: 'container',
                        html: '<div style="margin-bottom: 15px;">' +
                              '<label style="display: block; margin-bottom: 5px; font-weight: 600;">Вопрос (H2):</label>' +
                              '<input type="text" id="qa-question-input" placeholder="Например: Как установить WordPress?" style="width: 550px; padding: 8px; border: 1px solid #ddd; border-radius: 3px; box-sizing: border-box; font-size: 14px;">' +
                              '</div>' +
                              '<div>' +
                              '<label style="display: block; margin-bottom: 5px; font-weight: 600;">Ответ (суть статьи):</label>' +
                              '<textarea id="qa-answer-editor" style="width: 550px; height: 280px; border: 1px solid #ddd; padding: 8px; box-sizing: border-box; resize: vertical; font-family: Arial, sans-serif; font-size: 14px;"></textarea>' +
                              '<div style="margin-top: 8px; font-size: 12px; color: #666; max-width: 550px;">💡 Для SEO рекомендуется до 350 символов. Можно использовать форматирование, ссылки и списки.</div>' +
                              '</div>'
                    }
                ],
                onopen: function() {
                    // Инициализируем TinyMCE для поля ответа
                    setTimeout(function() {
                        tinymce.init({
                            selector: '#qa-answer-editor',
                            inline: false,
                            menubar: false,
                            plugins: 'link lists',
                            toolbar: 'bold italic underline | link | bullist numlist | removeformat',
                            setup: function(ed) {
                                window.qaAnswerEditor = ed;
                            },
                            forced_root_block: 'p',
                            entity_encoding: 'raw',
                            statusbar: false,
                            width: 550,
                            height: 280,
                            content_css: false,
                            skin: false
                        });
                    }, 100);
                },
                onsubmit: function(e) {
                    var question = document.getElementById('qa-question-input').value.trim();
                    var answerEditor = window.qaAnswerEditor;
                    var answer = '';
                    
                    if (answerEditor) {
                        answer = answerEditor.getContent();
                    }
                    
                    // Валидация
                    if (!question) {
                        alert('Пожалуйста, введите вопрос');
                        return false;
                    }
                    
                    if (!answer || answer === '' || answer === '<p></p>' || answer === '<p><br></p>') {
                        alert('Пожалуйста, введите ответ');
                        return false;
                    }
                    
                    // Подсчет символов (без HTML тегов)
                    var tempDiv = document.createElement('div');
                    tempDiv.innerHTML = answer;
                    var textLength = tempDiv.textContent.length;
                    
                    // Предупреждение о длине
                    if (textLength > 350) {
                        if (!confirm('Текст длинный (' + textLength + ' символов). Для SEO лучше до 350. Продолжить?')) {
                            return false;
                        }
                    }
                    
                    // Формируем HTML блока
                    var qaBlock = 
                        '<div class="qa-container">' +
                            '<span class="qa-label">Быстрый ответ</span>' +
                            '<h2>' + escapeHtml(question) + '</h2>' +
                            answer +
                        '</div>' +
                        '<p>&nbsp;</p>';
                    
                    // Вставляем в редактор
                    editor.insertContent(qaBlock);
                    
                    // Очищаем временный редактор
                    if (answerEditor) {
                        answerEditor.destroy();
                    }
                }
            });
        }
        
        // Функция экранирования HTML
        function escapeHtml(text) {
            var map = {
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#039;'
            };
            return text.replace(/[&<>"']/g, function(m) { return map[m]; });
        }
        
        // Добавляем команду для редактирования существующего блока
        editor.on('dblclick', function(e) {
            var target = e.target;
            var qaContainer = null;
            
            // Ищем родительский .qa-container
            var checkElement = target;
            while (checkElement && checkElement !== editor.getBody()) {
                if (checkElement.classList && checkElement.classList.contains('qa-container')) {
                    qaContainer = checkElement;
                    break;
                }
                checkElement = checkElement.parentNode;
            }
            
            if (qaContainer) {
                e.preventDefault();
                editQABlock(qaContainer);
            }
        });
        
        // Функция редактирования существующего блока
        function editQABlock(container) {
            var h2 = container.querySelector('h2');
            var questionText = h2 ? h2.textContent : '';
            
            // Получаем весь контент после h2
            var answerContent = '';
            var currentNode = h2 ? h2.nextSibling : container.querySelector('.qa-label').nextSibling;
            
            while (currentNode) {
                if (currentNode.nodeType === 1) { // Element node
                    if (currentNode.tagName !== 'H2' && !currentNode.classList.contains('qa-label')) {
                        answerContent += currentNode.outerHTML;
                    }
                } else if (currentNode.nodeType === 3) { // Text node
                    var text = currentNode.textContent.trim();
                    if (text) {
                        answerContent += text;
                    }
                }
                currentNode = currentNode.nextSibling;
            }
            
            editor.windowManager.open({
                title: 'Редактировать блок "Быстрый ответ"',
                width: 600,
                height: 500,
                body: [
                    {
                        type: 'container',
                        html: '<div style="margin-bottom: 15px;">' +
                              '<label style="display: block; margin-bottom: 5px; font-weight: 600;">Вопрос (H2):</label>' +
                              '<input type="text" id="qa-question-input" value="' + escapeHtml(questionText) + '" style="width: 550px; padding: 8px; border: 1px solid #ddd; border-radius: 3px; box-sizing: border-box; font-size: 14px;">' +
                              '</div>' +
                              '<div>' +
                              '<label style="display: block; margin-bottom: 5px; font-weight: 600;">Ответ (суть статьи):</label>' +
                              '<textarea id="qa-answer-editor" style="width: 550px; height: 280px; border: 1px solid #ddd; padding: 8px; box-sizing: border-box; resize: vertical; font-family: Arial, sans-serif; font-size: 14px;"></textarea>' +
                              '<div style="margin-top: 8px; font-size: 12px; color: #666; max-width: 550px;">💡 Для SEO рекомендуется до 350 символов. Можно использовать форматирование, ссылки и списки.</div>' +
                              '</div>'
                    }
                ],
                onopen: function() {
                    setTimeout(function() {
                        tinymce.init({
                            selector: '#qa-answer-editor',
                            inline: false,
                            menubar: false,
                            plugins: 'link lists',
                            toolbar: 'bold italic underline | link | bullist numlist | removeformat',
                            setup: function(ed) {
                                window.qaAnswerEditor = ed;
                                ed.on('init', function() {
                                    ed.setContent(answerContent);
                                });
                            },
                            forced_root_block: 'p',
                            entity_encoding: 'raw',
                            statusbar: false,
                            width: 550,
                            height: 280,
                            content_css: false,
                            skin: false
                        });
                    }, 100);
                },
                onsubmit: function(e) {
                    var question = document.getElementById('qa-question-input').value.trim();
                    var answerEditor = window.qaAnswerEditor;
                    var answer = answerEditor ? answerEditor.getContent() : '';
                    
                    if (!question || !answer) {
                        alert('Заполните все поля');
                        return false;
                    }
                    
                    // Обновляем блок
                    var newBlock = 
                        '<div class="qa-container">' +
                            '<span class="qa-label">Быстрый ответ</span>' +
                            '<h2>' + escapeHtml(question) + '</h2>' +
                            answer +
                        '</div>';
                    
                    editor.dom.setOuterHTML(container, newBlock);
                    
                    if (answerEditor) {
                        answerEditor.destroy();
                    }
                }
            });
        }
    });
})();