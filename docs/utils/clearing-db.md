-- 1. Usuń wszystkie zmaterializowane templates i template parts
DELETE FROM wp_posts
WHERE post_type IN ('wp_template', 'wp_template_part')
AND post_name LIKE '%';

-- 2. Usuń wszystkie meta powiązane z constructor
DELETE FROM wp_postmeta
WHERE meta_key LIKE '_constructor%';

-- 3. Usuń meta z constructor dla synced patterns
DELETE FROM wp_postmeta
WHERE post_id IN (
    SELECT ID FROM wp_posts WHERE post_type = 'wp_block'
)
AND meta_key LIKE '_constructor%';

-- 4. Wyczyść transients constructor
DELETE FROM wp_options
WHERE option_name LIKE '_transient_%constructor%'
OR option_name LIKE '_transient_timeout_%constructor%';

-- 5. Wyczyść template materialization locks
DELETE FROM wp_options
WHERE option_name LIKE 'constructor_materializing_%';

-- 6. OPCJONALNIE: Usuń wszystkie pliki CSS (to trzeba zrobić przez PHP/Bash)
-- Pliki są w: wp-content/uploads/constructor-css/

-- Zweryfikuj co zostało:
SELECT post_type, COUNT(*) as count
FROM wp_posts
WHERE post_type IN ('wp_template', 'wp_template_part', 'wp_block')
GROUP BY post_type;

SELECT COUNT(*) as constructor_meta_count
FROM wp_postmeta
WHERE meta_key LIKE '_constructor%';