import React, { useState } from 'react';
import { Search, Plus, Phone, Mail, MoreHorizontal, Calendar, Filter, X, Save, Trash2, Edit2 } from 'lucide-react';
import { Contact } from '../types';

interface ContactsProps {
  contacts: Contact[];
  onUpdate: (contacts: Contact[]) => void;
}

export const Contacts: React.FC<ContactsProps> = ({ contacts, onUpdate }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  
  // Form State
  const [formData, setFormData] = useState<Partial<Contact>>({});

  const filteredContacts = contacts.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.phone.includes(searchTerm)
  );

  const handleOpenModal = (contact?: Contact) => {
    if (contact) {
      setEditingContact(contact);
      setFormData(contact);
    } else {
      setEditingContact(null);
      setFormData({
        status: 'Lead',
        role: 'New Contact'
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !formData.email) {
      alert("Please fill in all required fields.");
      return;
    }

    if (editingContact) {
      // Update
      const updated = contacts.map(c => c.id === editingContact.id ? { ...c, ...formData } as Contact : c);
      onUpdate(updated);
    } else {
      // Create
      const newContact: Contact = {
        id: Date.now().toString(),
        name: formData.name!,
        phone: formData.phone!,
        email: formData.email!,
        role: formData.role || 'N/A',
        status: (formData.status as any) || 'Lead',
        lastContacted: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      };
      onUpdate([...contacts, newContact]);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this contact?")) {
      onUpdate(contacts.filter(c => c.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
           <h1 className="text-2xl font-bold text-white">Contacts</h1>
           <p className="text-slate-400 text-sm">Manage your leads and customer directory.</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 shadow-lg shadow-blue-900/20"
        >
          <Plus className="w-4 h-4" /> Add Contact
        </button>
      </div>

      <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden shadow-sm">
        <div className="p-4 border-b border-slate-700 flex items-center gap-4 bg-slate-800/50">
           <div className="relative flex-1 max-w-md">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
             <input 
               type="text" 
               placeholder="Search contacts by name, phone or email..." 
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
               className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-sm text-white focus:outline-none focus:border-blue-500 transition-colors"
             />
           </div>
           <button className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg border border-transparent hover:border-slate-600 transition-all">
             <Filter className="w-4 h-4" />
           </button>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900/50 border-b border-slate-700">
                <th className="p-4 text-xs font-semibold text-slate-400 uppercase tracking-wider pl-6">Name / Role</th>
                <th className="p-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Contact Info</th>
                <th className="p-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Status</th>
                <th className="p-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">Last Contacted</th>
                <th className="p-4 text-xs font-semibold text-slate-400 uppercase tracking-wider text-right pr-6">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {filteredContacts.length > 0 ? filteredContacts.map((contact) => (
                <tr key={contact.id} className="hover:bg-slate-700/30 transition-colors group">
                  <td className="p-4 pl-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm shadow-md">
                        {contact.name.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <div className="font-medium text-white group-hover:text-blue-400 transition-colors">{contact.name}</div>
                        <div className="text-xs text-slate-400">{contact.role}</div>
                      </div>
                    </div>
                  </td>
                  <td className="p-4 space-y-1">
                    <div className="flex items-center gap-2 text-sm text-slate-300">
                      <Phone className="w-3.5 h-3.5 text-slate-500" /> <span className="font-mono text-xs">{contact.phone}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-slate-300">
                      <Mail className="w-3.5 h-3.5 text-slate-500" /> <span className="text-xs">{contact.email}</span>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide border ${
                      contact.status === 'Customer' ? 'bg-green-500/10 text-green-400 border-green-500/20' :
                      contact.status === 'Lead' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                      'bg-slate-500/10 text-slate-400 border-slate-500/20'
                    }`}>
                      {contact.status}
                    </span>
                  </td>
                  <td className="p-4 text-sm text-slate-400">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-slate-600" /> {contact.lastContacted}
                    </div>
                  </td>
                  <td className="p-4 text-right pr-6">
                    <div className="flex items-center justify-end gap-2 opacity-80 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => handleOpenModal(contact)}
                        className="text-slate-400 hover:text-blue-400 p-2 hover:bg-slate-700 rounded-lg transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => handleDelete(contact.id)}
                        className="text-slate-400 hover:text-red-400 p-2 hover:bg-slate-700 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-500">
                    No contacts found matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-xl w-full max-w-md shadow-2xl animate-fade-in">
             <div className="p-5 border-b border-slate-800 flex justify-between items-center">
                <h3 className="text-lg font-bold text-white">{editingContact ? 'Edit Contact' : 'New Contact'}</h3>
                <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white"><X className="w-5 h-5"/></button>
             </div>
             <form onSubmit={handleSave} className="p-6 space-y-4">
                <div>
                   <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Full Name</label>
                   <input required type="text" value={formData.name || ''} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white focus:border-blue-500 focus:outline-none" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Phone</label>
                    <input required type="text" value={formData.phone || ''} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white focus:border-blue-500 focus:outline-none" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Status</label>
                    <select value={formData.status || 'Lead'} onChange={e => setFormData({...formData, status: e.target.value as any})} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white focus:border-blue-500 focus:outline-none">
                       <option value="Lead">Lead</option>
                       <option value="Customer">Customer</option>
                       <option value="Inactive">Inactive</option>
                    </select>
                  </div>
                </div>
                <div>
                   <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Email Address</label>
                   <input required type="email" value={formData.email || ''} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white focus:border-blue-500 focus:outline-none" />
                </div>
                <div>
                   <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Role / Company</label>
                   <input type="text" value={formData.role || ''} onChange={e => setFormData({...formData, role: e.target.value})} className="w-full bg-slate-950 border border-slate-800 rounded-lg px-4 py-3 text-white focus:border-blue-500 focus:outline-none" />
                </div>
                <div className="pt-4 flex justify-end gap-3">
                   <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-slate-400 hover:text-white">Cancel</button>
                   <button type="submit" className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-medium shadow-lg flex items-center gap-2">
                      <Save className="w-4 h-4" /> Save Contact
                   </button>
                </div>
             </form>
          </div>
        </div>
      )}
    </div>
  );
};