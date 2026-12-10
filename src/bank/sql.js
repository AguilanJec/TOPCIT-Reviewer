export const datasets = {
  market: {
    name: 'Harbor Market',
    description: 'Customers, placed orders, order lines, and the product catalog. Money uses integer cents.',
    schema: {
      customers: 'id INTEGER PRIMARY KEY, name TEXT NOT NULL, city TEXT NOT NULL',
      products: 'id INTEGER PRIMARY KEY, name TEXT NOT NULL, category TEXT NOT NULL, price INTEGER NOT NULL',
      orders: 'id INTEGER PRIMARY KEY, customer_id INTEGER REFERENCES customers(id), placed TEXT NOT NULL, status TEXT NOT NULL',
      lines: 'order_id INTEGER REFERENCES orders(id), product_id INTEGER REFERENCES products(id), quantity INTEGER NOT NULL, PRIMARY KEY(order_id, product_id)'
    },
    rows: {
      customers: [[1,'Ira','Cebu'],[2,'Nico','Davao'],[3,'Mai','Cebu'],[4,'Rui','Baguio'],[5,'Lia','Davao']],
      products: [[1,'Rice','Pantry',105],[2,'Mug','Home',350],[3,'Tea','Pantry',240],[4,'Towel','Home',500],[5,'Journal','Office',700],[6,'Tape','Office',100]],
      orders: [[11,1,'2026-01-01','paid'],[12,1,'2026-01-08','paid'],[13,2,'2026-01-08','void'],[14,3,'2026-02-01','paid'],[15,4,'2026-02-08','pending'],[16,2,'2026-02-08','paid'],[17,3,'2026-02-12','paid']],
      lines: [[11,1,2],[11,2,1],[12,3,1],[13,1,7],[13,5,1],[14,2,3],[14,3,2],[15,6,4],[16,1,1],[16,4,2],[17,3,1]]
    },
    extra: {
      customers: [[6,'Dara','Cebu'],[7,'Teo','Iloilo']],
      products: [[7,'Bowl','Home',350],[8,'Cocoa','Pantry',80]],
      orders: [[18,6,'2026-01-03','paid'],[19,1,'2026-02-16','paid'],[20,4,'2026-02-17','paid'],[21,5,'2026-01-09','void']],
      lines: [[18,7,1],[18,1,2],[19,2,1],[19,8,9],[20,6,7],[21,7,1]]
    }
  },
  clinic: {
    name: 'Bay Clinic',
    description: 'Clinic rosters, visits, and optional invoices. Dates use YYYY-MM-DD. Invoice amounts are integer cents.',
    schema: {
      clinics: 'id INTEGER PRIMARY KEY, name TEXT NOT NULL, district TEXT NOT NULL',
      patients: 'id INTEGER PRIMARY KEY, name TEXT NOT NULL, birth_year INTEGER NOT NULL',
      clinicians: 'id INTEGER PRIMARY KEY, name TEXT NOT NULL, clinic_id INTEGER REFERENCES clinics(id), specialty TEXT NOT NULL',
      visits: 'id INTEGER PRIMARY KEY, patient_id INTEGER REFERENCES patients(id), clinician_id INTEGER REFERENCES clinicians(id), day TEXT NOT NULL, status TEXT NOT NULL, minutes INTEGER',
      invoices: 'visit_id INTEGER PRIMARY KEY REFERENCES visits(id), amount INTEGER NOT NULL, paid_day TEXT'
    },
    rows: {
      clinics: [[1,'East','Rizal'],[2,'Pier','Laguna'],[3,'Pine','Rizal'],[4,'Hill','Quezon']],
      patients: [[1,'Tess',1987],[2,'Omar',2002],[3,'Elle',1962],[4,'Noel',1979],[5,'Kai',2011]],
      clinicians: [[1,'D. Cruz',1,'Family'],[2,'H. Ong',1,'Dental'],[3,'S. Tan',2,'Family'],[4,'R. Lee',3,'Dental'],[5,'M. Lim',2,'Vision']],
      visits: [[21,1,1,'2026-04-01','done',20],[22,1,2,'2026-04-02','done',30],[23,2,1,'2026-04-02','no-show',null],[24,3,3,'2026-04-08','done',40],[25,2,3,'2026-04-10','done',20],[26,4,2,'2026-04-13','scheduled',null],[27,5,1,'2026-05-02','done',15],[28,3,5,'2026-05-03','done',40]],
      invoices: [[21,4000,'2026-04-02'],[22,6500,null],[24,5000,'2026-04-08'],[25,4000,null],[28,7200,'2026-05-07']]
    },
    extra: {
      clinics: [[5,'Lake','Laguna']],
      patients: [[6,'Zo',1964],[7,'Bea',1993]],
      clinicians: [[6,'C. Santos',4,'Vision'],[7,'G. Chan',5,'Family']],
      visits: [[29,6,6,'2026-04-30','done',30],[30,1,1,'2026-05-09','done',28],[31,4,7,'2026-05-09','no-show',null],[32,6,6,'2026-05-09','done',60],[33,6,2,'2026-04-30','done',25]],
      invoices: [[29,8000,null],[30,4000,'2026-05-10'],[32,6000,'2026-05-10']]
    }
  }
};

const questions = {
market: [
['Pantry price list','Return product id, name, and price for Pantry products by price ascending, then id.','SELECT id,name,price FROM products WHERE category=\'Pantry\' ORDER BY price,id','Filter the catalog before sorting by price and ID.'],
['Cebu customers','Return id and name for Cebu customers, by id ascending.','SELECT id,name FROM customers WHERE city=\'Cebu\' ORDER BY id','A WHERE filter keeps rows with the exact city.'],
['Orders placed in February','Return id and placed for orders in February 2026, sorted by placed then id, both ascending.','SELECT id,placed FROM orders WHERE placed>=\'2026-02-01\' AND placed<\'2026-03-01\' ORDER BY placed,id','A half-open range includes every February date and excludes March.'],
['Count each order status','Return status and order count per status, sorted by status ascending.','SELECT status,COUNT(*) FROM orders GROUP BY status ORDER BY status','GROUP BY produces one result row per observed status.'],
['List category price ranges','Return category, minimum price, maximum price, sorted by category.','SELECT category,MIN(price),MAX(price) FROM products GROUP BY category ORDER BY category','MIN and MAX are evaluated independently within each category.'],
['Label paid orders','Return paid order id and customer name, by order id ascending.','SELECT o.id,c.name FROM orders o JOIN customers c ON c.id=o.customer_id WHERE o.status=\'paid\' ORDER BY o.id','Join the customer through the foreign key, then filter paid orders.'],
['Compute line amounts','Return order_id, product_id, and price times quantity for orders with id 11 or 14, ordered by both IDs ascending.','SELECT l.order_id,l.product_id,l.quantity*p.price FROM lines l JOIN products p ON p.id=l.product_id WHERE l.order_id IN (11,14) ORDER BY l.order_id,l.product_id','The price comes from the product and applies once for each unit on the line.'],
['Include customers without orders','Return customer id and their total order count, including zero counts. Sort by customer id.','SELECT c.id,COUNT(o.id) FROM customers c LEFT JOIN orders o ON o.customer_id=c.id GROUP BY c.id ORDER BY c.id','A LEFT JOIN preserves customers and COUNT on the order ID ignores the unmatched NULL.'],
['Find customers without paid orders','Return id and name for customers who have no paid orders, sorted by id.','SELECT c.id,c.name FROM customers c WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id=c.id AND o.status=\'paid\') ORDER BY c.id','The correlated lookup checks for any paid order, which distinguishes paid history from void or pending rows.'],
['Find never-ordered products','Return id and name for products that appear on no order line of any status, by id.','SELECT p.id,p.name FROM products p LEFT JOIN lines l ON l.product_id=p.id WHERE l.order_id IS NULL ORDER BY p.id','An unmatched line means the product has never been referenced.'],
['Find repeat paying customers','Return customer_id and paid order count for customers with two or more paid orders. Sort by customer_id.','SELECT customer_id,COUNT(*) FROM orders WHERE status=\'paid\' GROUP BY customer_id HAVING COUNT(*)>=2 ORDER BY customer_id','WHERE filters individual orders and HAVING filters the grouped counts.'],
['Paid quantity by product','Return product_id and summed quantity on paid orders. Include only products with paid lines. Sort by quantity descending then product_id ascending.','SELECT l.product_id,SUM(l.quantity) AS units FROM lines l JOIN orders o ON o.id=l.order_id WHERE o.status=\'paid\' GROUP BY l.product_id ORDER BY units DESC,l.product_id','Join lines to paid orders before summing. The secondary sort makes tied quantities deterministic.'],
['Total market revenue','Return one cell with the combined price times quantity for all paid order lines.','SELECT SUM(p.price*l.quantity) FROM lines l JOIN orders o ON o.id=l.order_id JOIN products p ON p.id=l.product_id WHERE o.status=\'paid\'','Multiply before summing and exclude nonpaid orders.'],
['Revenue by customer city','Return city and paid revenue in cents for cities with paid lines. Order by city.','SELECT c.city,SUM(p.price*l.quantity) FROM customers c JOIN orders o ON o.customer_id=c.id JOIN lines l ON l.order_id=o.id JOIN products p ON p.id=l.product_id WHERE o.status=\'paid\' GROUP BY c.city ORDER BY c.city','The customer determines the city, and each paid line contributes its amount.'],
['Customers spanning product categories','Return customer_id and count of distinct product categories purchased on paid orders for customers with at least two categories. Sort by customer_id.','SELECT o.customer_id,COUNT(DISTINCT p.category) FROM orders o JOIN lines l ON l.order_id=o.id JOIN products p ON p.id=l.product_id WHERE o.status=\'paid\' GROUP BY o.customer_id HAVING COUNT(DISTINCT p.category)>=2 ORDER BY o.customer_id','Several lines within one category count once for that customer.'],
['Latest paid order per customer','Return customer_id, order id, and placed for the latest paid order per customer with paid orders. Break date ties by larger order id. Sort by customer_id.','WITH ranked AS (SELECT customer_id,id,placed,ROW_NUMBER() OVER(PARTITION BY customer_id ORDER BY placed DESC,id DESC) rn FROM orders WHERE status=\'paid\') SELECT customer_id,id,placed FROM ranked WHERE rn=1 ORDER BY customer_id','ROW_NUMBER ranks paid orders separately for every customer.'],
['Running paid quantity by date','Return placed date, units sold that date, and cumulative paid units through that date. Sort by placed date. Include only dates with paid lines.','WITH daily AS (SELECT o.placed,SUM(l.quantity) units FROM orders o JOIN lines l ON l.order_id=o.id WHERE o.status=\'paid\' GROUP BY o.placed) SELECT placed,units,SUM(units) OVER (ORDER BY placed ROWS UNBOUNDED PRECEDING) FROM daily ORDER BY placed','Aggregate all lines per day before applying the running window sum.'],
['Cities with different order outcomes','Return the distinct cities with at least one paid order and at least one void order from any customer in that same city. Sort by city.','SELECT c.city FROM customers c JOIN orders o ON o.customer_id=c.id GROUP BY c.city HAVING SUM(o.status=\'paid\')>0 AND SUM(o.status=\'void\')>0 ORDER BY c.city','Grouping by city allows the two statuses to come from different customers.'],
['Above-category prices','Return product id and price for products priced strictly above their own category average, by id.','SELECT p.id,p.price FROM products p WHERE p.price>(SELECT AVG(q.price) FROM products q WHERE q.category=p.category) ORDER BY p.id','Use a correlated average over all catalog products in the same category.'],
['Rank products within categories','Return category, product id, and dense price rank within each category, with most expensive rank 1. Order by category, rank, then product id ascending.','SELECT category,id,DENSE_RANK() OVER(PARTITION BY category ORDER BY price DESC) AS rnk FROM products ORDER BY category,rnk,id','Equal prices share a rank and dense ranking does not skip the next rank.']
],
clinic: [
['Dentist roster','Return clinician id and name for Dental clinicians, by id.','SELECT id,name FROM clinicians WHERE specialty=\'Dental\' ORDER BY id','Filter by the specialty column on the clinician roster.'],
['Patients born before 1980','Return id, name, and birth_year for patients born before 1980. Sort by birth_year then id.','SELECT id,name,birth_year FROM patients WHERE birth_year<1980 ORDER BY birth_year,id','Use a strict comparison so 1980 does not qualify.'],
['Unpaid invoices','Return visit_id and amount for unpaid invoices, sorted by amount descending then visit_id ascending.','SELECT visit_id,amount FROM invoices WHERE paid_day IS NULL ORDER BY amount DESC,visit_id','IS NULL tests an absent payment date.'],
['April no-shows','Return id and day for no-show visits in April 2026, ordered by day and then id.','SELECT id,day FROM visits WHERE status=\'no-show\' AND day>=\'2026-04-01\' AND day<\'2026-05-01\' ORDER BY day,id','Combine the status predicate with a half-open date range.'],
['Visits with recorded durations','Return id and minutes for visits with any recorded duration, ordered by minutes descending and id ascending.','SELECT id,minutes FROM visits WHERE minutes IS NOT NULL ORDER BY minutes DESC,id','Exclude unknown durations before sorting.'],
['Connect clinician and clinic','Return clinician id, clinician name, and clinic name for each clinician, by clinician id.','SELECT c.id,c.name,h.name FROM clinicians c JOIN clinics h ON h.id=c.clinic_id ORDER BY c.id','The clinician clinic_id refers to the clinic primary key.'],
['Show completed appointments','Return each done visit id, patient name, and clinician name, by visit id.','SELECT v.id,p.name,c.name FROM visits v JOIN patients p ON p.id=v.patient_id JOIN clinicians c ON c.id=v.clinician_id WHERE v.status=\'done\' ORDER BY v.id','Join each role through its own foreign key on the visit.'],
['Count clinicians at every site','Return clinic id and count of assigned clinicians, including zero, sorted by clinic id.','SELECT h.id,COUNT(c.id) FROM clinics h LEFT JOIN clinicians c ON c.clinic_id=h.id GROUP BY h.id ORDER BY h.id','Count the non-NULL clinician ID to preserve zero for empty clinics.'],
['Find unbilled completed visits','Return ids for done visits with no invoice row, sorted by visit id.','SELECT v.id FROM visits v WHERE v.status=\'done\' AND NOT EXISTS (SELECT 1 FROM invoices i WHERE i.visit_id=v.id) ORDER BY v.id','An unpaid invoice is still an invoice. Check for row existence.'],
['Locate patients without completed visits','Return id and name for patients with no done visit, by id.','SELECT p.id,p.name FROM patients p WHERE NOT EXISTS (SELECT 1 FROM visits v WHERE v.patient_id=p.id AND v.status=\'done\') ORDER BY p.id','A patient with only scheduled or no-show visits still qualifies.'],
['Count repeat visits','Return patient_id and number of done visits for patients with at least two done visits. Sort by patient_id.','SELECT patient_id,COUNT(*) FROM visits WHERE status=\'done\' GROUP BY patient_id HAVING COUNT(*)>=2 ORDER BY patient_id','Filter individual visits before grouping and use HAVING on the count.'],
['Summarize workload by specialty','Return specialty and total recorded minutes for done visits, including only specialties with a done visit. Sort by specialty.','SELECT c.specialty,SUM(v.minutes) FROM visits v JOIN clinicians c ON c.id=v.clinician_id WHERE v.status=\'done\' GROUP BY c.specialty ORDER BY c.specialty','Specialty is attached to the clinician, while duration belongs to the visit.'],
['Paid revenue by district','Return district and total paid invoice amount for districts with a paid invoice. Sort by district.','SELECT h.district,SUM(i.amount) FROM invoices i JOIN visits v ON v.id=i.visit_id JOIN clinicians c ON c.id=v.clinician_id JOIN clinics h ON h.id=c.clinic_id WHERE i.paid_day IS NOT NULL GROUP BY h.district ORDER BY h.district','Use the clinic district of the clinician on each invoiced visit.'],
['Count actual patients per clinician','Return clinician_id and count of distinct patients seen in done visits, only for clinicians with at least one done visit. Sort by clinician_id.','SELECT clinician_id,COUNT(DISTINCT patient_id) FROM visits WHERE status=\'done\' GROUP BY clinician_id ORDER BY clinician_id','Multiple completed visits for one clinician-patient pair count once.'],
['First completed encounter','Return patient_id, visit id, and day of the first done visit for each patient with a done visit. Break ties using the smaller visit id. Sort by patient_id.','WITH ranked AS (SELECT patient_id,id,day,ROW_NUMBER() OVER(PARTITION BY patient_id ORDER BY day,id) rn FROM visits WHERE status=\'done\') SELECT patient_id,id,day FROM ranked WHERE rn=1 ORDER BY patient_id','The rank starts at one for each patient and uses the visit ID as a tie-break.'],
['Clinic April and May volume','Return clinic id, count of April 2026 done visits, and count of May 2026 done visits for every clinic, even clinics with zeros. Sort by clinic id.','SELECT h.id,SUM(CASE WHEN v.day>=\'2026-04-01\' AND v.day<\'2026-05-01\' THEN 1 ELSE 0 END),SUM(CASE WHEN v.day>=\'2026-05-01\' AND v.day<\'2026-06-01\' THEN 1 ELSE 0 END) FROM clinics h LEFT JOIN clinicians c ON c.clinic_id=h.id LEFT JOIN visits v ON v.clinician_id=c.id AND v.status=\'done\' GROUP BY h.id ORDER BY h.id','Keep every clinic with outer joins, and put status filtering in the visit join.'],
['Find extended appointments','Return id and minutes of done visits strictly above their own clinician’s average done-visit duration, by id.','SELECT v.id,v.minutes FROM visits v WHERE v.status=\'done\' AND v.minutes>(SELECT AVG(v2.minutes) FROM visits v2 WHERE v2.clinician_id=v.clinician_id AND v2.status=\'done\') ORDER BY v.id','The reference average must be calculated per clinician using completed visits.'],
['Payment lag in calendar days','For paid invoices, return visit_id and integer days between the visit and payment. Sort by visit_id.','SELECT i.visit_id,CAST(julianday(i.paid_day)-julianday(v.day) AS INTEGER) FROM invoices i JOIN visits v ON v.id=i.visit_id WHERE i.paid_day IS NOT NULL ORDER BY i.visit_id','Subtract SQLite Julian day values, with payment after visit, and cast to an integer.'],
['Same-day visits with different clinicians','Return distinct patient_id and day for patients with done visits from at least two different clinicians on the same day. Sort by patient_id then day.','SELECT patient_id,day FROM visits WHERE status=\'done\' GROUP BY patient_id,day HAVING COUNT(DISTINCT clinician_id)>=2 ORDER BY patient_id,day','Group at patient-day grain and count distinct clinicians.'],
['Share of completed visits billed','Return one numeric cell with the percentage of done visits that have an invoice, rounded to one decimal place.','SELECT ROUND(100.0*COUNT(i.visit_id)/COUNT(*),1) FROM visits v LEFT JOIN invoices i ON i.visit_id=v.id WHERE v.status=\'done\'','The denominator includes all completed visits. The numerator includes any completed visit with an invoice, even if unpaid.']
]
};

export const sqlQuestions = Object.entries(questions).flatMap(([dataset, entries]) => entries.map(([title, prompt, solution, explanation], i) => ({
  id: 'sql-' + dataset + '-' + String(i + 1).padStart(2, '0'),
  title, prompt, solution, explanation, dataset, module: 'data', format: 'SQL',
  difficulty: i < 5 ? 'Foundational' : i < 13 ? 'Intermediate' : 'Advanced',
  starter: '-- Write a SQLite SELECT query.\n'
})));
