# Run after building: bundle exec ruby _tests/misc_test.rb
require 'nokogiri'
require 'json'
require 'kramdown'

root = File.expand_path('..', __dir__)
destination = ENV.fetch('JEKYLL_DESTINATION', File.join(root, '_site'))
page = Nokogiri::HTML(File.read(File.join(destination, 'misc/index.html')))
raise 'Conference calendar must be first' unless page.at_css('.archive').element_children.first['id'] == 'conference-ddls'
raise 'Missing accessible topic controls' unless page.css('.ddl-topics button[aria-pressed]').size == 4
raise 'Missing conference views' unless page.css('#ddl-view option').map { |node| node['value'] } == %w[upcoming all]
snapshot = JSON.parse(page.at_css('#conference-snapshot').text)
raise 'Missing conference fallback data' unless snapshot.fetch('conferences').size == 18
raise 'Missing module' unless page.at_css('script[type="module"]')['src'].include?('conference-deadlines.mjs?v=')
raise 'Conference module must load from the current origin' unless page.at_css('script[type="module"]')['src'].start_with?('/') && !page.at_css('script[type="module"]')['src'].start_with?('//')
raise 'Resource groups should be collapsible' unless page.css('.resource-group').size == 4 && page.css('.resource-group[open]').empty?
raise 'Lost courses, books or reading lists' unless page.css('.resource-group').first(3).map { |node| node.css('a').size } == [15, 16, 5]
raise 'Missing Stanford CS 329Z course' unless page.css('.resource-group').first.at_css('a[href="https://cs329z.stanford.edu/"]')&.text == 'CS 329Z: Engineering AI Agents'
raise 'Resource Markdown was not rendered' if page.css('.resource-group').any? { |node| node.text.include?('](') }
raise 'Missing data license' unless File.exist?(File.join(destination, 'assets/data/ccfddl-LICENSE.txt'))
puts 'PASS: conference calendar, fallback data, accessible filters and all 36 course/book/reading-list links render correctly.'
