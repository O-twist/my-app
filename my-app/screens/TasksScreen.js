
import React, { useEffect, useState, useContext, useRef } from "react";
import { View, Text, FlatList, TextInput, TouchableOpacity, StyleSheet, Alert, KeyboardAvoidingView, Platform } from "react-native";
import { collection, doc, onSnapshot, query, orderBy, addDoc, deleteDoc } from "firebase/firestore";
import { db, serverTimestamp } from "../firebase";
import { SelectedProjectContext } from "../context/SelectedProjectContext";

export default function TasksScreen({ route, navigation }) {
  const { projectId: routeProjectId } = route.params || {};
  const { selectedProject, setSelectedProject } = useContext(SelectedProjectContext);
  const [project, setProject] = useState(selectedProject || null);
  const [tasks, setTasks] = useState([]);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const projectId = project ? project.id : routeProjectId;
  const projectDocRef = doc(db, "projects", projectId);

  
  const mounted = useRef(true);
  useEffect(() => () => { mounted.current = false; }, []);


  useEffect(() => {
    if (!project && routeProjectId) {
      const unsub = onSnapshot(projectDocRef, (snap) => {
        if (!snap.exists()) {
          
          Alert.alert("Project removed", "This project was deleted. Returning to Projects list.");
          navigation.navigate("Projects");
          return;
        }
        const projData = { id: snap.id, ...snap.data() };
        setProject(projData);
        setSelectedProject(projData);
      }, (err) => console.error("project watch error", err));

      return () => unsub();
    }
  }, []);

  
  useEffect(() => {
    if (!projectId) return;
    const unsubProject = onSnapshot(projectDocRef, (snap) => {
      if (!snap.exists()) {
       
        if (navigation.canGoBack()) {
          Alert.alert("Project deleted", "This project was deleted. Returning to Projects.");
          navigation.navigate("Projects");
        } else {
          navigation.reset({ index: 0, routes: [{ name: "HomeTabs" }] });
        }
      } else {
        const proj = { id: snap.id, ...snap.data() };
        setProject(proj);
        setSelectedProject(proj);
      }
    }, (err) => console.error("project doc listener error", err));
    return () => unsubProject();
  }, [projectId]);

 
  useEffect(() => {
    if (!projectId) return;
    const tasksCol = collection(db, "projects", projectId, "tasks");
    const q = query(tasksCol, orderBy("createdAt", "desc"));
    const unsubTasks = onSnapshot(q, (snapshot) => {
      const t = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      if (mounted.current) setTasks(t);
    }, (err) => console.error("tasks listener error", err));
    return () => unsubTasks();
  }, [projectId]);

  const addTask = async () => {
    const title = (newTaskTitle || "").trim();
    if (!title) return;
    try {
      const tasksCol = collection(db, "projects", projectId, "tasks");
      await addDoc(tasksCol, { title, createdAt: serverTimestamp() });
      setNewTaskTitle("");
    } catch (err) {
      console.error("add task error", err);
      Alert.alert("Error", "Could not add task.");
    }
  };

  const removeTask = async (taskId) => {
    try {
      await deleteDoc(doc(db, "projects", projectId, "tasks", taskId));
    } catch (err) {
      console.error("delete task error", err);
      Alert.alert("Error", "Could not delete task.");
    }
  };

  const renderTask = ({ item }) => (
    <View style={styles.taskRow}>
      <Text style={styles.taskText}>{item.title}</Text>
      <TouchableOpacity onPress={() => removeTask(item.id)} style={styles.deleteBtn}>
        <Text style={{ color: "#fff" }}>Delete</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <View style={styles.container}>
        <Text style={styles.projectTitle}>{project?.name ?? "Project"}</Text>

        {tasks.length === 0 ? (
          <View style={styles.center}><Text>No tasks found for this project.</Text></View>
        ) : (
          <FlatList
            data={tasks}
            keyExtractor={item => item.id}
            renderItem={renderTask}
            ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
            contentContainerStyle={{ paddingVertical: 8 }}
          />
        )}

        <View style={styles.inputRow}>
          <TextInput
            placeholder="New task title"
            value={newTaskTitle}
            onChangeText={setNewTaskTitle}
            style={styles.input}
            onSubmitEditing={addTask}
            returnKeyType="done"
          />
          <TouchableOpacity onPress={addTask} style={styles.addBtn}>
            <Text style={{ color: "#fff" }}>Add</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  projectTitle: { fontSize: 20, fontWeight: "700", marginBottom: 12 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  inputRow: { flexDirection: "row", alignItems: "center", paddingTop: 12 },
  input: { flex: 1, backgroundColor: "#fff", padding: 12, borderRadius: 8, borderWidth: 1, borderColor: "#ddd" },
  addBtn: { marginLeft: 8, paddingVertical: 12, paddingHorizontal: 14, backgroundColor: "#007AFF", borderRadius: 8 },
  taskRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", backgroundColor: "#fff", padding: 12, borderRadius: 8 },
  taskText: { fontSize: 16 },
  deleteBtn: { backgroundColor: "#FF3B30", padding: 8, borderRadius: 6 }
});
