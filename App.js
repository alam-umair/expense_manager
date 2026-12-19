import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const COLORS = {
  ink: '#18221F',
  muted: '#8B9691',
  paper: '#F6F8F5',
  white: '#FFFFFF',
  green: '#B9F36A',
  deepGreen: '#233E32',
  line: '#ECF0EB',
};

const CATEGORIES = [
  { name: 'Food', icon: '🥑', color: '#E8F4D8' },
  { name: 'Transport', icon: '🚕', color: '#E5EDFF' },
  { name: 'Shopping', icon: '🛍️', color: '#FCE7EA' },
  { name: 'Bills', icon: '💡', color: '#FFF1D8' },
  { name: 'Health', icon: '💊', color: '#E5F4F2' },
  { name: 'Other', icon: '✨', color: '#F0E9FC' },
];

const daysAgo = (days, hours, minutes) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(hours, minutes, 0, 0);
  return date.getTime();
};

const INITIAL_TRANSACTIONS = [
  { id: '1', title: 'Sunday brunch', category: 'Food', amount: 24.5, type: 'expense', date: 'Today · 10:42 AM', timestamp: daysAgo(0, 10, 42) },
  { id: '2', title: 'Metro card', category: 'Transport', amount: 12, type: 'expense', date: 'Today · 8:15 AM', timestamp: daysAgo(0, 8, 15) },
  { id: '3', title: 'Monthly salary', category: 'Income', amount: 4200, type: 'income', date: 'Yesterday · 9:00 AM', timestamp: daysAgo(1, 9, 0) },
  { id: '4', title: 'New headphones', category: 'Shopping', amount: 86.99, type: 'expense', date: 'Yesterday · 4:32 PM', timestamp: daysAgo(1, 16, 32) },
  { id: '5', title: 'Electricity bill', category: 'Bills', amount: 64.2, type: 'expense', date: '3 days ago · 11:20 AM', timestamp: daysAgo(3, 11, 20) },
  { id: '6', title: 'Pharmacy', category: 'Health', amount: 18.75, type: 'expense', date: '4 days ago · 2:05 PM', timestamp: daysAgo(4, 14, 5) },
];

const BUDGETS = [
  { category: 'Food', limit: 500 },
  { category: 'Transport', limit: 180 },
  { category: 'Shopping', limit: 350 },
  { category: 'Bills', limit: 300 },
];
const TRANSACTIONS_KEY = '@pocket/transactions';

const money = (amount) =>
  `$${Math.abs(amount).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

const categoryDetails = (name) =>
  CATEGORIES.find((category) => category.name === name) || CATEGORIES[5];

const formatTransactionDate = (transaction) => {
  if (!Number.isFinite(transaction.timestamp)) return transaction.date;
  const date = new Date(transaction.timestamp);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const sameDay = (first, second) =>
    first.getFullYear() === second.getFullYear() &&
    first.getMonth() === second.getMonth() &&
    first.getDate() === second.getDate();
  const day = sameDay(date, today)
    ? 'Today'
    : sameDay(date, yesterday)
      ? 'Yesterday'
      : date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  return `${day} · ${date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`;
};

function SectionTitle({ title, action, onPress }) {
  return (
    <View style={styles.sectionHeading}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {action ? (
        <Pressable onPress={onPress} hitSlop={8}>
          <Text style={styles.sectionAction}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

function TransactionRow({ transaction }) {
  const isIncome = transaction.type === 'income';
  const category = categoryDetails(transaction.category);

  return (
    <View style={styles.transactionRow}>
      <View style={[styles.categoryIcon, { backgroundColor: category.color }]}>
        <Text style={styles.categoryEmoji}>{category.icon}</Text>
      </View>
      <View style={styles.transactionInfo}>
        <Text style={styles.transactionTitle} numberOfLines={1}>{transaction.title}</Text>
        <Text style={styles.transactionMeta}>{transaction.category} · {formatTransactionDate(transaction)}</Text>
      </View>
      <Text style={[styles.transactionAmount, isIncome && styles.incomeAmount]}>
        {isIncome ? '+' : '−'}{money(transaction.amount)}
      </Text>
    </View>
  );
}

function App() {
  const [transactions, setTransactions] = useState(INITIAL_TRANSACTIONS);
  const [storageReady, setStorageReady] = useState(false);
  const [storageAvailable, setStorageAvailable] = useState(true);
  const [activeTab, setActiveTab] = useState('Home');
  const [showAdd, setShowAdd] = useState(false);
  const [filter, setFilter] = useState('All');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [type, setType] = useState('expense');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    let active = true;

    const loadTransactions = async () => {
      try {
        const savedTransactions = await AsyncStorage.getItem(TRANSACTIONS_KEY);
        if (savedTransactions) {
          const parsed = JSON.parse(savedTransactions);
          const valid = Array.isArray(parsed) && parsed.every((transaction) => (
            transaction &&
            typeof transaction.id === 'string' &&
            typeof transaction.title === 'string' &&
            typeof transaction.category === 'string' &&
            typeof transaction.date === 'string' &&
            Number.isFinite(transaction.amount) &&
            transaction.amount > 0 &&
            (transaction.timestamp === undefined || Number.isFinite(transaction.timestamp)) &&
            (transaction.type === 'expense' || transaction.type === 'income')
          ));

          if (!valid) {
            throw new Error('Saved transactions have an invalid format.');
          }
          if (active) setTransactions(parsed);
        }
        if (active) setStorageReady(true);
      } catch (error) {
        if (active) {
          setStorageAvailable(false);
          setStorageReady(true);
          Alert.alert(
            'Local storage unavailable',
            `Your saved transactions could not be loaded. New changes will only last until you close the app.\n\n${error.message}`,
          );
        }
      }
    };

    loadTransactions();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!storageReady || !storageAvailable) return;

    AsyncStorage.setItem(TRANSACTIONS_KEY, JSON.stringify(transactions)).catch((error) => {
      setStorageAvailable(false);
      Alert.alert(
        'Could not save transactions',
        `Your changes are still visible for this session, but could not be saved on this device.\n\n${error.message}`,
      );
    });
  }, [storageAvailable, storageReady, transactions]);

  const currentDate = new Date();
  const monthStart = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getTime();
  const monthTransactions = transactions.filter((transaction) => (
    !Number.isFinite(transaction.timestamp) || transaction.timestamp >= monthStart
  ));

  const totals = useMemo(() => monthTransactions.reduce(
    (result, transaction) => {
      result[transaction.type] += transaction.amount;
      return result;
    },
    { income: 0, expense: 0 },
  ), [monthTransactions]);

  const spentByCategory = useMemo(() => monthTransactions.reduce((result, transaction) => {
    if (transaction.type === 'expense') {
      result[transaction.category] = (result[transaction.category] || 0) + transaction.amount;
    }
    return result;
  }, {}), [monthTransactions]);

  const filteredTransactions = transactions.filter((transaction) => (
    filter === 'All' || transaction.type === filter.toLowerCase()
  ));

  const monthLabel = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const dayLabel = currentDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  const budgetTotal = BUDGETS.reduce((sum, budget) => sum + budget.limit, 0);
  const remainingBudget = Math.max(budgetTotal - totals.expense, 0);
  const balance = totals.income - totals.expense;
  const greeting = currentDate.getHours() < 12
    ? 'morning'
    : currentDate.getHours() < 17
      ? 'afternoon'
      : 'evening';
  const weekStart = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth(),
    currentDate.getDate() - ((currentDate.getDay() + 6) % 7),
  );
  const weekDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(weekStart);
    date.setDate(date.getDate() + index);
    const dayTransactions = transactions.filter((transaction) => {
      if (transaction.type !== 'expense' || !Number.isFinite(transaction.timestamp)) return false;
      const timestamp = new Date(transaction.timestamp);
      return timestamp.getFullYear() === date.getFullYear() &&
        timestamp.getMonth() === date.getMonth() &&
        timestamp.getDate() === date.getDate();
    });
    return {
      label: date.toLocaleDateString('en-US', { weekday: 'narrow' }),
      amount: dayTransactions.reduce((sum, transaction) => sum + transaction.amount, 0),
      active: date.toDateString() === currentDate.toDateString(),
    };
  });
  const weeklyTotal = weekDays.reduce((sum, day) => sum + day.amount, 0);
  const weeklyPeak = Math.max(...weekDays.map((day) => day.amount), 1);

  const openAdd = () => {
    setTitle('');
    setAmount('');
    setCategory('Food');
    setType('expense');
    setFormError('');
    setShowAdd(true);
  };

  const saveTransaction = () => {
    const parsedAmount = Number(amount);
    if (!title.trim()) {
      setFormError('Add a short description for this transaction.');
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setFormError('Enter an amount greater than zero.');
      return;
    }

    setTransactions((current) => [{
      id: `${Date.now()}`,
      title: title.trim(),
      category: type === 'income' ? 'Income' : category,
      amount: parsedAmount,
      type,
      date: `Today · ${new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`,
      timestamp: Date.now(),
    }, ...current]);
    setShowAdd(false);
  };

  const renderHome = () => (
    <>
      <View style={styles.topBar}>
        <View style={styles.brand}>
          <View style={styles.brandMark}><Text style={styles.brandMarkText}>p</Text></View>
          <Text style={styles.brandName}>pocket</Text>
        </View>
        <Pressable style={styles.avatar} onPress={() => setActiveTab('Profile')}>
          <Text style={styles.avatarText}>A</Text>
          <View style={styles.onlineDot} />
        </Pressable>
      </View>

      <View style={styles.greetingBlock}>
        <Text style={styles.eyebrow}>{dayLabel.toUpperCase()}</Text>
        <Text style={styles.greeting}>Good {greeting}, Alex <Text style={styles.wave}>✳</Text></Text>
      </View>

      <View style={styles.balanceCard}>
        <View style={styles.cardTopLine}>
          <Text style={styles.balanceLabel}>TOTAL BALANCE</Text>
          <Pressable style={styles.monthPill} onPress={() => setActiveTab('Activity')}>
            <Text style={styles.monthPillText}>{monthLabel.split(' ')[0]} ⌄</Text>
          </Pressable>
        </View>
        <Text style={styles.balanceValue}>{money(balance)}</Text>
        <View style={styles.balanceDivider} />
        <View style={styles.balanceDetails}>
          <View style={styles.balanceItem}>
            <View style={styles.balanceIcon}><Text style={styles.balanceIconText}>↙</Text></View>
            <View>
              <Text style={styles.balanceDetailLabel}>INCOME</Text>
              <Text style={styles.balanceDetailValue}>{money(totals.income)}</Text>
            </View>
          </View>
          <View style={styles.balanceItem}>
            <View style={[styles.balanceIcon, styles.expenseIcon]}><Text style={styles.balanceIconText}>↗</Text></View>
            <View>
              <Text style={styles.balanceDetailLabel}>EXPENSES</Text>
              <Text style={styles.balanceDetailValue}>{money(totals.expense)}</Text>
            </View>
          </View>
        </View>
        <View style={styles.cardDecoration} />
      </View>

      <View style={styles.budgetCard}>
        <View style={styles.budgetHeader}>
          <View>
            <Text style={styles.budgetTitle}>Monthly budget</Text>
            <Text style={styles.budgetCaption}>{money(remainingBudget)} left to spend</Text>
          </View>
          <View style={styles.budgetBadge}>
            <Text style={styles.budgetBadgeText}>{totals.expense <= budgetTotal ? 'ON TRACK' : 'OVER LIMIT'}</Text>
          </View>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${Math.min((totals.expense / budgetTotal) * 100, 100)}%` }]} />
        </View>
        <View style={styles.budgetFoot}>
          <Text style={styles.budgetSpent}>{money(totals.expense)} <Text style={styles.budgetMuted}>spent</Text></Text>
          <Text style={styles.budgetMuted}>of {money(budgetTotal)}</Text>
        </View>
      </View>

      <SectionTitle title="Spending this week" action="See activity" onPress={() => setActiveTab('Activity')} />
      <View style={styles.chartCard}>
        <View style={styles.chartHeader}>
          <Text style={styles.chartAmount}>{money(weeklyTotal)}</Text>
          <Text style={styles.chartCompare}>THIS WEEK</Text>
        </View>
        <View style={styles.chart}>
          {weekDays.map((day, index) => {
            const height = day.amount ? Math.max(10, Math.round((day.amount / weeklyPeak) * 72)) : 5;
            return (
              <View key={`${day.label}-${index}`} style={styles.chartColumn}>
                <View style={[styles.chartBar, day.active && styles.chartBarActive, { height }]} />
                <Text style={[styles.chartDay, day.active && styles.chartDayActive]}>{day.label}</Text>
              </View>
            );
          })}
        </View>
      </View>

      <SectionTitle title="Recent transactions" action="View all" onPress={() => setActiveTab('Activity')} />
      <View style={styles.transactionCard}>
        {transactions.slice(0, 4).map((transaction) => (
          <TransactionRow key={transaction.id} transaction={transaction} />
        ))}
      </View>
      <Pressable style={styles.addButton} onPress={openAdd}>
        <Text style={styles.addButtonPlus}>＋</Text>
        <Text style={styles.addButtonText}>Add a transaction</Text>
      </Pressable>
    </>
  );

  const renderActivity = () => (
    <>
      <View style={styles.pageHeader}>
        <Text style={styles.eyebrow}>YOUR MONEY, IN MOTION</Text>
        <Text style={styles.pageTitle}>Activity</Text>
        <Text style={styles.pageSubtitle}>Every little thing, all in one place.</Text>
      </View>
      <View style={styles.activitySummary}>
        <View><Text style={styles.activityLabel}>INCOME</Text><Text style={styles.activityIncome}>+{money(totals.income)}</Text></View>
        <View style={styles.summarySeparator} />
        <View><Text style={styles.activityLabel}>SPENT</Text><Text style={styles.activityExpense}>−{money(totals.expense)}</Text></View>
      </View>
      <View style={styles.filterRow}>
        {['All', 'Expense', 'Income'].map((option) => (
          <Pressable
            key={option}
            style={[styles.filterChip, filter === option && styles.filterChipActive]}
            onPress={() => setFilter(option)}
          >
            <Text style={[styles.filterText, filter === option && styles.filterTextActive]}>{option}</Text>
          </Pressable>
        ))}
      </View>
      <Text style={styles.listDateHeading}>TRANSACTIONS</Text>
      <View style={styles.transactionCard}>
        {filteredTransactions.length ? filteredTransactions.map((transaction) => (
          <TransactionRow key={transaction.id} transaction={transaction} />
        )) : <Text style={styles.emptyState}>No transactions to show yet.</Text>}
      </View>
      <Pressable style={styles.addButton} onPress={openAdd}>
        <Text style={styles.addButtonPlus}>＋</Text>
        <Text style={styles.addButtonText}>Add a transaction</Text>
      </Pressable>
    </>
  );

  const renderBudgets = () => (
    <>
      <View style={styles.pageHeader}>
        <Text style={styles.eyebrow}>{monthLabel.toUpperCase()}</Text>
        <Text style={styles.pageTitle}>Your budgets</Text>
        <Text style={styles.pageSubtitle}>A little plan goes a long way.</Text>
      </View>
      <View style={styles.budgetOverview}>
        <Text style={styles.budgetOverviewLabel}>TOTAL SPENT</Text>
        <Text style={styles.budgetOverviewAmount}>{money(totals.expense)}</Text>
        <Text style={styles.budgetOverviewHint}>of {money(budgetTotal)} monthly limit</Text>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${Math.min((totals.expense / budgetTotal) * 100, 100)}%` }]} />
        </View>
      </View>
      <SectionTitle title="By category" />
      {BUDGETS.map((budget) => {
        const details = categoryDetails(budget.category);
        const spent = spentByCategory[budget.category] || 0;
        const progress = Math.min(spent / budget.limit, 1);
        return (
          <View style={styles.categoryBudget} key={budget.category}>
            <View style={[styles.categoryIcon, { backgroundColor: details.color }]}>
              <Text style={styles.categoryEmoji}>{details.icon}</Text>
            </View>
            <View style={styles.categoryBudgetInfo}>
              <View style={styles.categoryBudgetTop}>
                <Text style={styles.categoryBudgetName}>{budget.category}</Text>
                <Text style={styles.categoryBudgetAmount}>{money(spent)} <Text style={styles.categoryBudgetLimit}>/ {money(budget.limit)}</Text></Text>
              </View>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, styles.categoryProgress, progress > 0.8 && styles.progressWarning, { width: `${progress * 100}%` }]} />
              </View>
            </View>
          </View>
        );
      })}
      <View style={styles.tipCard}>
        <Text style={styles.tipIcon}>✦</Text>
        <View style={styles.tipCopy}>
          <Text style={styles.tipTitle}>You’re doing great!</Text>
          <Text style={styles.tipText}>
            {totals.expense <= budgetTotal
              ? 'You’ve kept your spending within your monthly plan so far.'
              : 'Your spending is over this month’s plan. Review the categories to see where it went.'}
          </Text>
        </View>
      </View>
    </>
  );

  const renderProfile = () => (
    <>
      <View style={styles.profileHero}>
        <View style={[styles.avatar, styles.profileAvatar]}><Text style={styles.profileAvatarText}>A</Text></View>
        <Text style={styles.pageTitle}>Alex Morgan</Text>
        <Text style={styles.pageSubtitle}>Making money feel a little simpler.</Text>
      </View>
      <View style={styles.profileCard}>
        <Text style={styles.profileCardLabel}>YOUR MONTH AT A GLANCE</Text>
        <View style={styles.profileStat}><Text style={styles.profileStatLabel}>Income received</Text><Text style={styles.profileStatValue}>{money(totals.income)}</Text></View>
        <View style={styles.profileStat}><Text style={styles.profileStatLabel}>Total spent</Text><Text style={styles.profileStatValue}>{money(totals.expense)}</Text></View>
        <View style={[styles.profileStat, styles.profileStatLast]}><Text style={styles.profileStatLabel}>Still in your pocket</Text><Text style={styles.profileStatValue}>{money(balance)}</Text></View>
      </View>
      <View style={styles.tipCard}>
        <Text style={styles.tipIcon}>♡</Text>
        <View style={styles.tipCopy}>
          <Text style={styles.tipTitle}>Your finances, your way</Text>
          <Text style={styles.tipText}>Pocket keeps your spending clear and your goals close.</Text>
        </View>
      </View>
    </>
  );

  const tabs = [
    { name: 'Home', icon: '⌂' },
    { name: 'Activity', icon: '↕' },
    { name: 'Budgets', icon: '▤' },
    { name: 'Profile', icon: '◉' },
  ];

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.paper} />
      <View style={styles.appContainer}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {activeTab === 'Home' ? renderHome() : null}
          {activeTab === 'Activity' ? renderActivity() : null}
          {activeTab === 'Budgets' ? renderBudgets() : null}
          {activeTab === 'Profile' ? renderProfile() : null}
        </ScrollView>
        <View style={styles.tabBar}>
          {tabs.map((tab) => {
            const selected = activeTab === tab.name;
            return (
              <Pressable key={tab.name} style={styles.tab} onPress={() => setActiveTab(tab.name)}>
                <Text style={[styles.tabIcon, selected && styles.tabIconActive]}>{tab.icon}</Text>
                <Text style={[styles.tabLabel, selected && styles.tabLabelActive]}>{tab.name}</Text>
                {selected ? <View style={styles.tabIndicator} /> : null}
              </Pressable>
            );
          })}
        </View>
      </View>

      <Modal visible={showAdd} animationType="slide" transparent onRequestClose={() => setShowAdd(false)}>
        <KeyboardAvoidingView
          style={styles.modalBackdrop}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <Pressable style={styles.modalDismissArea} onPress={() => setShowAdd(false)} />
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <View style={styles.modalTitleRow}>
              <View>
                <Text style={styles.modalEyebrow}>KEEP IT IN THE LOOP</Text>
                <Text style={styles.modalTitle}>New transaction</Text>
              </View>
              <Pressable style={styles.closeButton} onPress={() => setShowAdd(false)}><Text style={styles.closeButtonText}>×</Text></Pressable>
            </View>
            <View style={styles.typeSwitch}>
              {['expense', 'income'].map((option) => (
                <Pressable
                  key={option}
                  style={[styles.typeOption, type === option && styles.typeOptionActive]}
                  onPress={() => setType(option)}
                >
                  <Text style={[styles.typeOptionText, type === option && styles.typeOptionTextActive]}>
                    {option === 'expense' ? 'Expense' : 'Income'}
                  </Text>
                </Pressable>
              ))}
            </View>
            <Text style={styles.inputLabel}>AMOUNT</Text>
            <View style={styles.amountInputWrap}>
              <Text style={styles.currencySign}>$</Text>
              <TextInput
                style={styles.amountInput}
                value={amount}
                onChangeText={(value) => {
                  setAmount(value);
                  if (formError) setFormError('');
                }}
                placeholder="0.00"
                placeholderTextColor="#AAB3AD"
                keyboardType="decimal-pad"
                accessibilityLabel="Transaction amount"
              />
            </View>
            <Text style={styles.inputLabel}>WHAT WAS IT FOR?</Text>
            <TextInput
              style={styles.textInput}
              value={title}
              onChangeText={(value) => {
                setTitle(value);
                if (formError) setFormError('');
              }}
              placeholder="e.g. Coffee with Sam"
              placeholderTextColor="#AAB3AD"
              maxLength={50}
              returnKeyType="done"
            />
            {formError ? <Text style={styles.formError}>{formError}</Text> : null}
            {type === 'expense' ? (
              <>
                <Text style={styles.inputLabel}>CATEGORY</Text>
                <View style={styles.categoryChoices}>
                  {CATEGORIES.map((item) => (
                    <Pressable
                      key={item.name}
                      style={[styles.categoryChoice, category === item.name && styles.categoryChoiceActive]}
                      onPress={() => setCategory(item.name)}
                    >
                      <Text style={styles.choiceEmoji}>{item.icon}</Text>
                      <Text style={[styles.choiceName, category === item.name && styles.choiceNameActive]}>{item.name}</Text>
                    </Pressable>
                  ))}
                </View>
              </>
            ) : null}
            <Pressable
              style={[styles.saveButton, (!title.trim() || !Number(amount)) && styles.saveButtonDisabled]}
              onPress={saveTransaction}
            >
              <Text style={styles.saveButtonText}>Save transaction  →</Text>
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.paper },
  appContainer: { flex: 1, backgroundColor: COLORS.paper },
  scrollView: { flex: 1 },
  content: { paddingHorizontal: 22, paddingTop: 10, paddingBottom: 28 },
  topBar: { height: 46, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 },
  brand: { flexDirection: 'row', alignItems: 'center' },
  brandMark: { width: 30, height: 30, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.green },
  brandMarkText: { color: COLORS.deepGreen, fontSize: 21, lineHeight: 25, fontWeight: '900' },
  brandName: { marginLeft: 8, color: COLORS.ink, fontWeight: '800', fontSize: 19, letterSpacing: -0.8 },
  avatar: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: '#E4EADF', borderWidth: 2, borderColor: COLORS.white },
  avatarText: { color: COLORS.deepGreen, fontSize: 14, fontWeight: '800' },
  onlineDot: { position: 'absolute', right: 0, bottom: 0, width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.green, borderWidth: 2, borderColor: COLORS.paper },
  greetingBlock: { marginBottom: 17 },
  eyebrow: { color: COLORS.muted, fontSize: 9, fontWeight: '800', letterSpacing: 1.65 },
  greeting: { marginTop: 7, color: COLORS.ink, fontSize: 24, fontWeight: '700', letterSpacing: -0.8 },
  wave: { color: '#96C84D', fontSize: 19 },
  balanceCard: { overflow: 'hidden', position: 'relative', backgroundColor: COLORS.deepGreen, borderRadius: 22, padding: 21, marginBottom: 15 },
  cardTopLine: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  balanceLabel: { color: '#B4C7BC', fontSize: 9, fontWeight: '700', letterSpacing: 1.3 },
  monthPill: { borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.12)', paddingHorizontal: 11, paddingVertical: 6 },
  monthPillText: { color: COLORS.white, fontSize: 10, fontWeight: '600' },
  balanceValue: { color: COLORS.white, fontSize: 34, fontWeight: '700', letterSpacing: -1.2, marginTop: 9 },
  balanceDivider: { height: 1, backgroundColor: 'rgba(255,255,255,0.14)', marginVertical: 17 },
  balanceDetails: { flexDirection: 'row', columnGap: 32 },
  balanceItem: { flexDirection: 'row', alignItems: 'center' },
  balanceIcon: { width: 27, height: 27, borderRadius: 9, backgroundColor: COLORS.green, alignItems: 'center', justifyContent: 'center', marginRight: 9 },
  expenseIcon: { backgroundColor: '#F5C7A6' },
  balanceIconText: { fontSize: 15, fontWeight: '800', color: COLORS.deepGreen },
  balanceDetailLabel: { color: '#B4C7BC', fontSize: 8, fontWeight: '700', letterSpacing: 1 },
  balanceDetailValue: { color: COLORS.white, fontSize: 13, fontWeight: '700', marginTop: 3 },
  cardDecoration: { width: 122, height: 122, borderRadius: 61, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)', position: 'absolute', right: -54, top: -62 },
  budgetCard: { borderRadius: 18, backgroundColor: COLORS.white, padding: 17, marginBottom: 23, borderWidth: 1, borderColor: '#EFF2ED' },
  budgetHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  budgetTitle: { color: COLORS.ink, fontSize: 14, fontWeight: '700' },
  budgetCaption: { color: COLORS.muted, fontSize: 11, marginTop: 4 },
  budgetBadge: { borderRadius: 10, backgroundColor: '#EDF7E3', paddingHorizontal: 9, paddingVertical: 6 },
  budgetBadgeText: { color: '#527839', fontSize: 10, fontWeight: '700' },
  progressTrack: { height: 7, overflow: 'hidden', borderRadius: 5, backgroundColor: '#EEF1ED', marginTop: 14 },
  progressFill: { height: '100%', borderRadius: 5, backgroundColor: '#9BCC61' },
  budgetFoot: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 9 },
  budgetSpent: { color: COLORS.ink, fontSize: 10, fontWeight: '700' },
  budgetMuted: { color: COLORS.muted, fontWeight: '400' },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  sectionTitle: { color: COLORS.ink, fontSize: 16, fontWeight: '700', letterSpacing: -0.3 },
  sectionAction: { color: '#708D5C', fontSize: 11, fontWeight: '700' },
  chartCard: { backgroundColor: COLORS.white, borderRadius: 18, borderWidth: 1, borderColor: '#EFF2ED', paddingHorizontal: 17, paddingTop: 15, paddingBottom: 9, marginBottom: 23 },
  chartHeader: { flexDirection: 'row', alignItems: 'baseline' },
  chartAmount: { color: COLORS.ink, fontSize: 19, fontWeight: '700', letterSpacing: -0.4 },
  chartCompare: { color: '#6E9A49', fontSize: 9, fontWeight: '700' },
  compareMuted: { color: COLORS.muted, fontWeight: '400' },
  chart: { height: 103, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', paddingTop: 11 },
  chartColumn: { alignItems: 'center', justifyContent: 'flex-end', width: 24 },
  chartBar: { width: 13, borderRadius: 8, backgroundColor: '#E9EEE6' },
  chartBarActive: { backgroundColor: COLORS.green },
  chartDay: { color: '#A6AFA9', fontSize: 9, marginTop: 7, fontWeight: '600' },
  chartDayActive: { color: COLORS.deepGreen, fontWeight: '800' },
  transactionCard: { backgroundColor: COLORS.white, borderRadius: 18, borderWidth: 1, borderColor: '#EFF2ED', paddingHorizontal: 14, marginBottom: 14 },
  transactionRow: { minHeight: 68, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#F1F3F0' },
  categoryIcon: { width: 39, height: 39, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  categoryEmoji: { fontSize: 17 },
  transactionInfo: { flex: 1, marginLeft: 11, marginRight: 8 },
  transactionTitle: { color: COLORS.ink, fontSize: 12, fontWeight: '700' },
  transactionMeta: { color: COLORS.muted, fontSize: 9, marginTop: 5 },
  transactionAmount: { color: COLORS.ink, fontSize: 12, fontWeight: '700' },
  incomeAmount: { color: '#5D8F45' },
  addButton: { height: 49, borderRadius: 15, backgroundColor: COLORS.green, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', marginTop: 1, marginBottom: 9 },
  addButtonPlus: { color: COLORS.deepGreen, fontSize: 20, fontWeight: '500', marginRight: 8 },
  addButtonText: { color: COLORS.deepGreen, fontSize: 12, fontWeight: '800' },
  tabBar: { height: 66, backgroundColor: COLORS.white, borderTopWidth: 1, borderTopColor: '#EDF0EC', flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', paddingHorizontal: 8 },
  tab: { width: '25%', height: 60, alignItems: 'center', justifyContent: 'center', paddingTop: 3 },
  tabIcon: { color: '#A2ACA5', fontSize: 20, lineHeight: 24, fontWeight: '600' },
  tabIconActive: { color: COLORS.deepGreen },
  tabLabel: { color: '#A2ACA5', fontSize: 9, marginTop: 2, fontWeight: '600' },
  tabLabelActive: { color: COLORS.deepGreen, fontWeight: '800' },
  tabIndicator: { width: 13, height: 3, borderRadius: 2, backgroundColor: COLORS.green, position: 'absolute', bottom: 0 },
  pageHeader: { paddingTop: 18, paddingBottom: 23 },
  pageTitle: { marginTop: 8, color: COLORS.ink, fontSize: 29, fontWeight: '700', letterSpacing: -1 },
  pageSubtitle: { color: COLORS.muted, fontSize: 12, marginTop: 5 },
  activitySummary: { height: 99, borderRadius: 18, backgroundColor: COLORS.deepGreen, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 21, marginBottom: 18 },
  activityLabel: { color: '#B4C7BC', fontSize: 8, fontWeight: '700', letterSpacing: 1 },
  activityIncome: { color: COLORS.green, fontWeight: '700', fontSize: 17, marginTop: 7 },
  activityExpense: { color: COLORS.white, fontWeight: '700', fontSize: 17, marginTop: 7 },
  summarySeparator: { width: 1, height: 37, backgroundColor: 'rgba(255,255,255,0.18)', marginHorizontal: 25 },
  filterRow: { flexDirection: 'row', columnGap: 8, marginBottom: 23 },
  filterChip: { paddingHorizontal: 16, paddingVertical: 9, borderRadius: 20, backgroundColor: COLORS.white, borderWidth: 1, borderColor: '#E9EDE8' },
  filterChipActive: { backgroundColor: COLORS.deepGreen, borderColor: COLORS.deepGreen },
  filterText: { color: COLORS.muted, fontSize: 10, fontWeight: '600' },
  filterTextActive: { color: COLORS.white, fontWeight: '700' },
  listDateHeading: { color: COLORS.muted, fontSize: 9, fontWeight: '800', letterSpacing: 1.3, marginBottom: 9 },
  emptyState: { textAlign: 'center', color: COLORS.muted, fontSize: 12, paddingVertical: 25 },
  budgetOverview: { backgroundColor: COLORS.deepGreen, borderRadius: 20, padding: 21, marginBottom: 25 },
  budgetOverviewLabel: { color: '#B4C7BC', fontSize: 9, fontWeight: '700', letterSpacing: 1.2 },
  budgetOverviewAmount: { color: COLORS.white, fontSize: 30, fontWeight: '700', marginTop: 8 },
  budgetOverviewHint: { color: '#B4C7BC', fontSize: 11, marginTop: 3 },
  categoryBudget: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, borderRadius: 16, padding: 13, marginTop: 9, borderWidth: 1, borderColor: '#EFF2ED' },
  categoryBudgetInfo: { flex: 1, marginLeft: 12 },
  categoryBudgetTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  categoryBudgetName: { color: COLORS.ink, fontSize: 12, fontWeight: '700' },
  categoryBudgetAmount: { color: COLORS.ink, fontSize: 10, fontWeight: '700' },
  categoryBudgetLimit: { color: COLORS.muted, fontWeight: '400' },
  categoryProgress: { marginTop: 10, height: 5 },
  progressWarning: { backgroundColor: '#E8A15C' },
  tipCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#EEF5E8', borderRadius: 16, padding: 15, marginTop: 20 },
  tipIcon: { color: '#719B4E', fontSize: 22, marginRight: 13 },
  tipCopy: { flex: 1 },
  tipTitle: { color: COLORS.ink, fontSize: 12, fontWeight: '700' },
  tipText: { color: '#778376', fontSize: 10, lineHeight: 15, marginTop: 4 },
  profileHero: { alignItems: 'center', paddingVertical: 38 },
  profileAvatar: { width: 76, height: 76, borderRadius: 38, backgroundColor: COLORS.green, marginBottom: 12 },
  profileAvatarText: { color: COLORS.deepGreen, fontSize: 28, fontWeight: '800' },
  profileCard: { backgroundColor: COLORS.white, borderRadius: 18, paddingHorizontal: 17, paddingTop: 18, borderWidth: 1, borderColor: '#EFF2ED' },
  profileCardLabel: { color: COLORS.muted, fontSize: 9, fontWeight: '800', letterSpacing: 1.1, marginBottom: 6 },
  profileStat: { minHeight: 54, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: COLORS.line },
  profileStatLast: { borderBottomWidth: 0 },
  profileStatLabel: { color: '#66726B', fontSize: 12 },
  profileStatValue: { color: COLORS.ink, fontWeight: '700', fontSize: 12 },
  modalBackdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(20,31,25,0.42)' },
  modalDismissArea: { flex: 1 },
  modalSheet: { backgroundColor: COLORS.paper, borderTopLeftRadius: 26, borderTopRightRadius: 26, paddingHorizontal: 22, paddingTop: 10, paddingBottom: Platform.OS === 'ios' ? 28 : 20 },
  modalHandle: { alignSelf: 'center', width: 38, height: 4, borderRadius: 2, backgroundColor: '#D8DED7', marginBottom: 18 },
  modalTitleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 17 },
  modalEyebrow: { color: COLORS.muted, fontSize: 8, fontWeight: '800', letterSpacing: 1.2 },
  modalTitle: { color: COLORS.ink, fontSize: 22, fontWeight: '700', marginTop: 4 },
  closeButton: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#E9EDE8', alignItems: 'center', justifyContent: 'center' },
  closeButtonText: { color: COLORS.ink, fontSize: 23, lineHeight: 25 },
  typeSwitch: { flexDirection: 'row', backgroundColor: '#E9EDE8', padding: 4, borderRadius: 13, marginBottom: 16 },
  typeOption: { flex: 1, alignItems: 'center', paddingVertical: 9, borderRadius: 10 },
  typeOptionActive: { backgroundColor: COLORS.white },
  typeOptionText: { color: COLORS.muted, fontSize: 11, fontWeight: '600' },
  typeOptionTextActive: { color: COLORS.deepGreen, fontWeight: '800' },
  inputLabel: { color: COLORS.muted, fontSize: 8, fontWeight: '800', letterSpacing: 1.1, marginBottom: 7, marginTop: 4 },
  amountInputWrap: { height: 49, flexDirection: 'row', alignItems: 'center', borderRadius: 13, backgroundColor: COLORS.white, borderWidth: 1, borderColor: '#E9EDE8', paddingHorizontal: 13, marginBottom: 12 },
  currencySign: { color: COLORS.deepGreen, fontSize: 18, fontWeight: '700', marginRight: 7 },
  amountInput: { flex: 1, color: COLORS.ink, fontSize: 18, fontWeight: '700', paddingVertical: 0 },
  textInput: { height: 45, borderRadius: 13, backgroundColor: COLORS.white, borderWidth: 1, borderColor: '#E9EDE8', paddingHorizontal: 13, color: COLORS.ink, fontSize: 12, marginBottom: 11 },
  formError: { color: '#A64B3F', fontSize: 10, marginTop: -4, marginBottom: 9 },
  categoryChoices: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 8, rowGap: 8, marginBottom: 15 },
  categoryChoice: { minWidth: '30%', height: 37, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderRadius: 11, backgroundColor: COLORS.white, borderWidth: 1, borderColor: '#E9EDE8', paddingHorizontal: 7 },
  categoryChoiceActive: { borderColor: '#83A96B', backgroundColor: '#EFF6E9' },
  choiceEmoji: { fontSize: 13, marginRight: 5 },
  choiceName: { color: '#647069', fontSize: 9, fontWeight: '600' },
  choiceNameActive: { color: COLORS.deepGreen, fontWeight: '800' },
  saveButton: { height: 49, alignItems: 'center', justifyContent: 'center', borderRadius: 15, backgroundColor: COLORS.green },
  saveButtonDisabled: { opacity: 0.55 },
  saveButtonText: { color: COLORS.deepGreen, fontWeight: '800', fontSize: 12 },
});

export default App;
