from cefrpy import CEFRAnalyzer

analyzer = CEFRAnalyzer()


def get_word_level(word):
    try:
        level = analyzer.get_average_word_level_CEFR(word)
        if level is None:
            return "C1"
        levels = ["A1", "A2", "B1", "B2", "C1", "C2"]
        # يرجع enum قيمته رقم من 1 لـ 6
        index = max(0, min(5, level.value - 1))
        return levels[index]
    except:
        return "C1"


def filter_by_user_level(words, user_level):
    levels = ["A1", "A2", "B1", "B2", "C1", "C2"]
    if user_level not in levels:
        user_level = "B1"
    user_index = levels.index(user_level)
    result = []
    for word in words:
        word_level = get_word_level(word)
        if levels.index(word_level) >= user_index:
            result.append({"word": word, "cefr_level": word_level})
    return result


def assess_user_level(known_words):
    levels = ["A1", "A2", "B1", "B2", "C1", "C2"]
    level_counts = {l: 0 for l in levels}
    for word in known_words:
        lvl = get_word_level(word)
        if lvl in level_counts:
            level_counts[lvl] += 1
    for level in reversed(levels):
        if level_counts[level] >= 5:
            return level
    return "A2"
